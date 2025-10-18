import express from 'express';
import bcrypt from 'bcryptjs';
import Agent from '../models/Agent.js';
import List from '../models/List.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Get agent's own items with pagination, search, and filter
router.get('/my-items', authMiddleware, async (req, res) => {
  try {
    const agentId = req.user.userId;
    const { page = 1, limit = 10, search = '', status = '' } = req.query;

    const list = await List.findOne({ agentId });

    if (!list) {
      return res.json({
        items: [],
        total: 0,
        page: parseInt(page),
        totalPages: 0
      });
    }

    let filteredItems = list.items;

    // Apply search filter
    if (search) {
      filteredItems = filteredItems.filter(item =>
        item.firstName.toLowerCase().includes(search.toLowerCase()) ||
        item.phone.includes(search) ||
        item.notes.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Apply status filter
    if (status) {
      filteredItems = filteredItems.filter(item => item.status === status);
    }

    const total = filteredItems.length;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedItems = filteredItems.slice(startIndex, endIndex);

    res.json({
      items: paginatedItems,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get agent items error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get agent stats
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const agentId = req.user.userId;
    const list = await List.findOne({ agentId });

    if (!list) {
      return res.json({
        totalAssigned: 0,
        pending: 0,
        contacted: 0,
        interested: 0,
        notInterested: 0,
        noAnswer: 0
      });
    }

    const stats = {
      totalAssigned: list.items.length,
      pending: list.items.filter(item => item.status === 'pending').length,
      contacted: list.items.filter(item => item.status === 'contacted').length,
      interested: list.items.filter(item => item.status === 'interested').length,
      notInterested: list.items.filter(item => item.status === 'not-interested').length,
      noAnswer: list.items.filter(item => item.status === 'no-answer').length
    };

    res.json(stats);
  } catch (error) {
    console.error('Get agent stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update item status
router.put('/items/:itemId/status', authMiddleware, async (req, res) => {
  try {
    const agentId = req.user.userId;
    const { itemId } = req.params;
    const { status, note } = req.body;

    const list = await List.findOne({ agentId });

    if (!list) {
      return res.status(404).json({ message: 'List not found' });
    }

    const item = list.items.id(itemId);

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    // Update status
    item.status = status;
    item.lastUpdated = new Date();

    // Add activity log
    item.activityLog.push({
      action: `Status changed to ${status}`,
      note: note || '',
      timestamp: new Date()
    });

    await list.save();

    res.json({ message: 'Status updated successfully', item });
  } catch (error) {
    console.error('Update item status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add note/activity to item
router.post('/items/:itemId/activity', authMiddleware, async (req, res) => {
  try {
    const agentId = req.user.userId;
    const { itemId } = req.params;
    const { action, note } = req.body;

    const list = await List.findOne({ agentId });

    if (!list) {
      return res.status(404).json({ message: 'List not found' });
    }

    const item = list.items.id(itemId);

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    // Add activity log
    item.activityLog.push({
      action,
      note: note || '',
      timestamp: new Date()
    });

    item.lastUpdated = new Date();
    await list.save();

    res.json({ message: 'Activity added successfully', item });
  } catch (error) {
    console.error('Add activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update item notes
router.put('/items/:itemId/notes', authMiddleware, async (req, res) => {
  try {
    const agentId = req.user.userId;
    const { itemId } = req.params;
    const { notes } = req.body;

    const list = await List.findOne({ agentId });

    if (!list) {
      return res.status(404).json({ message: 'List not found' });
    }

    const item = list.items.id(itemId);

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    item.notes = notes;
    item.lastUpdated = new Date();

    // Add activity log
    item.activityLog.push({
      action: 'Notes updated',
      note: 'Item notes were modified',
      timestamp: new Date()
    });

    await list.save();

    res.json({ message: 'Notes updated successfully', item });
  } catch (error) {
    console.error('Update notes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get agent profile
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const agentId = req.user.userId;
    const agent = await Agent.findById(agentId).select('-password');

    if (!agent) {
      return res.status(404).json({ message: 'Agent not found' });
    }

    res.json(agent);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update agent profile
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const agentId = req.user.userId;
    const { mobileNumber, currentPassword, newPassword } = req.body;

    const agent = await Agent.findById(agentId);

    if (!agent) {
      return res.status(404).json({ message: 'Agent not found' });
    }

    // Update mobile number if provided
    if (mobileNumber) {
      agent.mobileNumber = mobileNumber;
    }

    // Update password if provided
    if (currentPassword && newPassword) {
      const isMatch = await bcrypt.compare(currentPassword, agent.password);

      if (!isMatch) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }

      agent.password = newPassword;
    }

    await agent.save();

    const updatedAgent = await Agent.findById(agentId).select('-password');
    res.json({ message: 'Profile updated successfully', agent: updatedAgent });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
