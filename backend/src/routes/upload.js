import express from 'express';
import multer from 'multer';
import xlsx from 'xlsx';
import Agent from '../models/Agent.js';
import List from '../models/List.js';
import { authMiddleware } from '../middleware/auth.js';
import path from 'path';

const router = express.Router();

// Configure multer for file upload
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const allowedExtensions = ['.csv', '.xlsx', '.xls'];
    const ext = path.extname(file.originalname).toLowerCase();

    if (allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV, XLSX, and XLS files are allowed'));
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Upload and distribute CSV
router.post('/', authMiddleware, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a file' });
    }

    // Parse the file
    let data = [];
    const ext = path.extname(req.file.originalname).toLowerCase();

    if (ext === '.csv' || ext === '.xlsx' || ext === '.xls') {
      const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      data = xlsx.utils.sheet_to_json(worksheet);
    }

    // Validate data format
    if (data.length === 0) {
      return res.status(400).json({ message: 'File is empty or invalid format' });
    }

    // Validate required fields
    const requiredFields = ['FirstName', 'Phone'];
    const hasRequiredFields = data.every(row =>
      requiredFields.every(field => field in row)
    );

    if (!hasRequiredFields) {
      return res.status(400).json({
        message: 'Invalid file format. Required fields: FirstName, Phone, Notes (optional)'
      });
    }

    // Get all agents
    const agents = await Agent.find();
    if (agents.length === 0) {
      return res.status(400).json({ message: 'No agents available. Please create agents first.' });
    }

    // Clear existing lists
    await List.deleteMany({});

    // Distribute items among agents
    const itemsPerAgent = Math.floor(data.length / agents.length);
    const remainingItems = data.length % agents.length;

    let currentIndex = 0;
    const distributions = [];

    for (let i = 0; i < agents.length; i++) {
      // Calculate how many items this agent should get
      let itemCount = itemsPerAgent;
      if (i < remainingItems) {
        itemCount += 1; // Distribute remaining items sequentially
      }

      // Get items for this agent
      const agentItems = data.slice(currentIndex, currentIndex + itemCount).map(item => ({
        firstName: item.FirstName || '',
        phone: String(item.Phone || ''),
        notes: item.Notes || ''
      }));

      // Create list for agent
      const list = new List({
        agentId: agents[i]._id,
        items: agentItems
      });

      await list.save();

      distributions.push({
        agentId: agents[i]._id,
        agentName: agents[i].name,
        agentEmail: agents[i].email,
        itemCount: agentItems.length,
        items: agentItems
      });

      currentIndex += itemCount;
    }

    res.json({
      message: 'File uploaded and distributed successfully',
      totalItems: data.length,
      agentCount: agents.length,
      distributions
    });

  } catch (error) {
    console.error('Upload error:', error);
    if (error.message === 'Only CSV, XLSX, and XLS files are allowed') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Server error during file upload' });
  }
});

// Get distributions for all agents
router.get('/distributions', authMiddleware, async (req, res) => {
  try {
    const lists = await List.find().populate('agentId', '-password');

    const distributions = lists.map(list => ({
      agentId: list.agentId._id,
      agentName: list.agentId.name,
      agentEmail: list.agentId.email,
      agentMobile: list.agentId.mobileNumber,
      itemCount: list.items.length,
      items: list.items,
      uploadDate: list.uploadDate
    }));

    res.json(distributions);
  } catch (error) {
    console.error('Get distributions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get distribution for a specific agent
router.get('/distributions/:agentId', authMiddleware, async (req, res) => {
  try {
    const list = await List.findOne({ agentId: req.params.agentId }).populate('agentId', '-password');

    if (!list) {
      return res.status(404).json({ message: 'No distribution found for this agent' });
    }

    res.json({
      agentId: list.agentId._id,
      agentName: list.agentId.name,
      agentEmail: list.agentId.email,
      agentMobile: list.agentId.mobileNumber,
      itemCount: list.items.length,
      items: list.items,
      uploadDate: list.uploadDate
    });
  } catch (error) {
    console.error('Get agent distribution error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
