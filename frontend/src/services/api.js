import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Agent API
export const agentAPI = {
  getAll: () => api.get('/agents'),
  getById: (id) => api.get(`/agents/${id}`),
  create: (data) => api.post('/agents', data),
  update: (id, data) => api.put(`/agents/${id}`, data),
  delete: (id) => api.delete(`/agents/${id}`),
};

// Upload API
export const uploadAPI = {
  uploadFile: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  getDistributions: () => api.get('/upload/distributions'),
  getAgentDistribution: (agentId) => api.get(`/upload/distributions/${agentId}`),
};

// Agent Portal API
export const agentPortalAPI = {
  getMyItems: (params) => api.get('/agent-portal/my-items', { params }),
  getStats: () => api.get('/agent-portal/stats'),
  updateItemStatus: (itemId, data) => api.put(`/agent-portal/items/${itemId}/status`, data),
  addItemActivity: (itemId, data) => api.post(`/agent-portal/items/${itemId}/activity`, data),
  updateItemNotes: (itemId, data) => api.put(`/agent-portal/items/${itemId}/notes`, data),
  getProfile: () => api.get('/agent-portal/profile'),
  updateProfile: (data) => api.put('/agent-portal/profile', data),
};

export default api;
