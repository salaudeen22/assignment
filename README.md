# MERN Stack Agent Management System

A full-stack web application for managing agents and distributing task lists efficiently. Built with MongoDB, Express.js, React.js, and Node.js.

## Features

### Admin Portal
- **Secure Authentication** - JWT-based admin login
- **Agent Management** - Complete CRUD operations for agents
- **CSV Upload & Distribution** - Upload CSV files and automatically distribute items equally among agents
- **Distribution Overview** - Real-time view of how items are distributed across agents
- **Statistics Dashboard** - Track total agents, distributions, and items

### Agent Portal
- **Agent Authentication** - Secure login for agents
- **Task Management** - View assigned items with pagination, search, and filtering
- **Status Tracking** - Update item status (pending, contacted, interested, etc.)
- **Activity Logging** - Add detailed notes and activity logs for each item
- **Profile Management** - Update mobile number and password
- **Statistics View** - Personal dashboard with task completion stats

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication tokens
- **Bcrypt.js** - Password hashing
- **Multer** - File upload handling
- **XLSX** - CSV/Excel parsing

### Frontend
- **React.js** - UI library
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Context API** - State management
- **Tailwind CSS** - Utility-first CSS framework

## Project Structure

```
assignment/
├── backend/
│   ├── src/
│   │   ├── models/
│   │   │   ├── User.js          # Admin user model
│   │   │   ├── Agent.js         # Agent model
│   │   │   └── List.js          # Distribution list model
│   │   ├── routes/
│   │   │   ├── auth.js          # Authentication routes
│   │   │   ├── agent.js         # Agent CRUD routes
│   │   │   ├── upload.js        # File upload & distribution
│   │   │   └── agentPortal.js   # Agent portal routes
│   │   ├── middleware/
│   │   │   └── auth.js          # JWT verification middleware
│   │   ├── config/
│   │   │   └── database.js      # MongoDB connection
│   │   └── server.js            # Entry point
│   ├── .env                     # Environment variables
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AgentForm.jsx
│   │   │   ├── AgentList.jsx
│   │   │   ├── FileUpload.jsx
│   │   │   ├── DistributionView.jsx
│   │   │   └── PrivateRoute.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx         # Admin login
│   │   │   ├── Dashboard.jsx     # Admin dashboard
│   │   │   ├── AgentLogin.jsx    # Agent login
│   │   │   └── AgentDashboard.jsx # Agent portal
│   │   ├── context/
│   │   │   └── AuthContext.jsx   # Auth state management
│   │   ├── services/
│   │   │   └── api.js            # API service layer
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env                      # Environment variables
│   └── package.json
├── csv-template.csv              # Sample CSV template
└── README.md
```

## Prerequisites

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (v4.4 or higher) - [Download](https://www.mongodb.com/try/download/community)
- **npm** or **yarn** package manager

## Installation & Setup

### 1. Clone the Repository

```bash
cd assignment
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Environment variables are already configured in .env:
# - MONGODB_URI=mongodb://localhost:27017/mern-assignment
# - JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
# - PORT=5000
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory (from project root)
cd frontend

# Install dependencies
npm install

# Environment variables are already configured in .env:
# - VITE_API_BASE_URL=http://localhost:5000/api
```

### 4. Start MongoDB

```bash
# On macOS (Homebrew)
brew services start mongodb-community

# On Windows (as service)
net start MongoDB

# Or run mongod directly
mongod
```

### 5. Create Admin User

Start the backend server first, then create an admin account:

```bash
# Using curl
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

## Running the Application

### Start Backend Server

```bash
cd backend

# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

Backend runs on: **http://localhost:5000**

### Start Frontend Server

```bash
cd frontend

# Start development server
npm run dev
```

Frontend runs on: **http://localhost:5173**

### Access the Application

- **Admin Portal**: http://localhost:5173
  - Email: `admin@example.com`
  - Password: `admin123`

- **Agent Portal**: http://localhost:5173/agent/login
  - Use agent credentials created by admin

## Usage Guide

### Admin Workflow

#### 1. Login
- Navigate to http://localhost:5173
- Enter admin credentials
- Access admin dashboard

#### 2. Create Agents
- Go to "Agents" tab
- Click "+ Add Agent"
- Fill in agent details:
  - Name
  - Email
  - Mobile Number (with country code)
  - Password
- Click "Create"

#### 3. Upload CSV File

**CSV Format:**
```csv
FirstName,Phone,Notes
John,1234567890,Follow up needed
Jane,9876543210,VIP customer
Bob,5555555555,Interested in product
```

**Upload Process:**
- Go to "Upload CSV" tab
- Select CSV/XLSX/XLS file (max 5MB)
- Click "Upload and Distribute"
- System automatically distributes items equally among all agents

**Distribution Algorithm:**
- Items divided equally: `Math.floor(totalItems / totalAgents)`
- Remaining items distributed sequentially
- Example: 13 items ÷ 5 agents = [3, 3, 3, 2, 2]

#### 4. View Distributions
- Go to "Distributions" tab
- See summary statistics
- Expand agent cards to view their assigned items

### Agent Workflow

#### 1. Login
- Navigate to http://localhost:5173/agent/login
- Enter agent credentials provided by admin
- Access agent dashboard

#### 2. View Assigned Items
- Dashboard shows all assigned items
- Statistics cards display:
  - Total Assigned
  - Pending
  - Contacted
  - Interested
  - Not Interested
  - No Answer

#### 3. Manage Items
- **Search**: Filter by name, phone, or notes
- **Filter**: Filter by status
- **Update Status**: Use dropdown to change item status
- **Add Activity**: Click "Activity" button to log actions and notes

#### 4. Activity Logging
- Record all interactions with customers
- Add timestamped notes
- Track complete history per item

#### 5. Update Profile
- Click settings icon
- Update mobile number
- Change password

## API Endpoints

### Authentication
```
POST   /api/auth/register          # Register admin user
POST   /api/auth/login             # Admin login
POST   /api/auth/agent/login       # Agent login
```

### Agents (Protected - Admin Only)
```
GET    /api/agents                 # Get all agents
GET    /api/agents/:id             # Get single agent
POST   /api/agents                 # Create agent
PUT    /api/agents/:id             # Update agent
DELETE /api/agents/:id             # Delete agent
```

### Upload & Distribution (Protected - Admin Only)
```
POST   /api/upload                 # Upload and distribute CSV
GET    /api/upload/distributions   # Get all distributions
GET    /api/upload/distributions/:agentId  # Get agent's distribution
```

### Agent Portal (Protected - Agent Only)
```
GET    /api/agent-portal/my-items        # Get agent's items (paginated)
GET    /api/agent-portal/stats           # Get agent's statistics
PUT    /api/agent-portal/items/:itemId/status      # Update item status
POST   /api/agent-portal/items/:itemId/activity    # Add activity log
PUT    /api/agent-portal/items/:itemId/notes       # Update item notes
GET    /api/agent-portal/profile         # Get agent profile
PUT    /api/agent-portal/profile         # Update agent profile
```

## Environment Variables

### Backend (.env)
```env
MONGODB_URI=mongodb://localhost:27017/mern-assignment
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
PORT=5000
NODE_ENV=development
```

### Frontend (.env)
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Features Deep Dive

### Distribution Algorithm
- Fair and equal distribution of items
- Handles remainders efficiently
- Clears old distributions on new upload
- Maintains data integrity

### Security Features
- JWT token-based authentication
- Password hashing with bcrypt (10 rounds)
- Protected routes with middleware
- Role-based access control (Admin/Agent)
- Token expiration (24 hours)

### File Upload
- Accepts CSV, XLSX, XLS formats
- 5MB file size limit
- Memory-efficient processing
- Comprehensive validation
- Clear error messages

### Status Tracking
Available statuses for items:
- **Pending**: Not yet contacted
- **Contacted**: Initial contact made
- **No Answer**: Unable to reach
- **Interested**: Positive response
- **Not Interested**: Declined

### Activity Logging
- Timestamped entries
- Action + notes format
- Complete history tracking
- Reverse chronological display

## Validation & Error Handling

### File Upload Validation
- File type validation (.csv, .xlsx, .xls only)
- File size limit (5MB)
- Required columns check (FirstName, Phone)
- Empty file detection

### Form Validation
- Email format validation
- Required field checks
- Password strength requirements
- Duplicate email detection

### Error Messages
- User-friendly error messages
- Network error handling
- Authentication errors
- File upload errors

## Troubleshooting

### MongoDB Connection Issues
```bash
# Check if MongoDB is running
mongosh

# If connection fails, verify MONGODB_URI in backend/.env
```

### Port Already in Use
```bash
# Backend (port 5000)
# Change PORT in backend/.env

# Frontend (port 5173)
# Vite automatically uses next available port
```

### CORS Issues
- Ensure backend is running on port 5000
- Verify `VITE_API_BASE_URL` in frontend/.env
- Backend has CORS configured for ports 5173 and 5174

### Cannot Login
- Ensure admin user is created via register endpoint
- Check MongoDB is running
- Verify credentials are correct
- Check browser console for errors

## Development Tips

### Running Both Servers Simultaneously
```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

### Testing the API
Use tools like:
- **Postman**
- **Thunder Client** (VS Code extension)
- **curl** (command line)

### Database Inspection
```bash
# Connect to MongoDB
mongosh

# Use the database
use mern-assignment

# View collections
show collections

# Query data
db.agents.find()
db.lists.find()
db.users.find()
```

## Production Deployment Checklist

- [ ] Use strong JWT_SECRET
- [ ] Enable HTTPS
- [ ] Use production MongoDB instance (MongoDB Atlas)
- [ ] Implement rate limiting
- [ ] Add input sanitization
- [ ] Set up proper logging
- [ ] Enable security headers
- [ ] Configure CORS for production domain
- [ ] Set NODE_ENV=production
- [ ] Minify and optimize frontend build
- [ ] Set up environment-specific configs
- [ ] Enable error tracking (e.g., Sentry)

## Future Enhancements

- [ ] Email notifications to agents
- [ ] Export distribution reports (PDF/Excel)
- [ ] Bulk agent import via CSV
- [ ] Real-time updates with WebSockets
- [ ] Advanced analytics and charts
- [ ] Task completion tracking
- [ ] Activity logs for admin actions
- [ ] Agent performance metrics
- [ ] Mobile responsive improvements
- [ ] Dark mode support

## License

This project is created as an assignment and is for educational purposes.

## Support

For any questions or issues, please create an issue in the repository or contact the development team.

---

**Developed using the MERN Stack (MongoDB, Express.js, React.js, Node.js)**
