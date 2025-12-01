// src/services/api.js

const API_BASE_URL = 'http://localhost:3000';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;

    // Ambil token dari localStorage
    const token = localStorage.getItem('token');

    const config = {
      headers: {
        ...(options.body instanceof FormData
          ? {} // Jangan set Content-Type, browser akan otomatis handle
          : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);

      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch {
          // If response is not JSON, use status text
          errorMessage = response.statusText || errorMessage;
        }
        
        throw new Error(errorMessage);
      }

      if (response.status === 204 || response.headers.get('content-length') === '0') {
        return null;
      }

      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      }
      
      // For non-JSON responses (like file downloads)
      return response;
    } catch (error) {
      console.error('API Request Error:', error);
      throw error;
    }
  }

  get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  }

  post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  put(endpoint, data) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  patch(endpoint, data) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }

  // Khusus untuk upload file
  upload(endpoint, formData) {
    return this.request(endpoint, {
      method: 'POST',
      body: formData,
    });
  }

  // Untuk download file
  async download(endpoint, filename) {
    const response = await this.request(endpoint, { method: 'GET' });
    
    if (response instanceof Response) {
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || 'download';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    }
    
    return response;
  }
}

const apiService = new ApiService();

// ======== Auth Services ========
export const authService = {
  // Login user
  login: async (credentials) => {
    const response = await apiService.post('/auth/login', credentials);
    
    // Auto-save auth data if login successful
    if (response && response.token) {
      authService.setAuthData(response.token, response.user);
    }
    
    return response;
  },

  // Register new user
  register: async (userData) => {
    const response = await apiService.post('/auth/register', userData);
    
    // Auto-save auth data if registration successful
    if (response && response.token) {
      authService.setAuthData(response.token, response.user);
    }
    
    return response;
  },

  // Get current authenticated user info
  getCurrentUser: () => apiService.get('/auth/me'),

  // Refresh token
  refreshToken: () => apiService.post('/auth/refresh'),

  // Logout user
  logout: async () => {
    try {
      // Call logout endpoint if it exists
      await apiService.post('/auth/logout');
    } catch (error) {
      console.log('Logout endpoint not available or failed');
    } finally {
      // Always clear local storage
      authService.clearAuthData();
    }
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    const token = localStorage.getItem('token');
    if (!token) return false;
    
    try {
      // Basic token validation (check if expired)
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      return payload.exp > currentTime;
    } catch {
      return false;
    }
  },

  // Get user from localStorage
  getStoredUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  // Get token from localStorage
  getToken: () => localStorage.getItem('token'),

  // Set auth data in localStorage
  setAuthData: (token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },

  // Clear auth data from localStorage
  clearAuthData: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Update stored user data
  updateStoredUser: (userData) => {
    const currentUser = authService.getStoredUser();
    if (currentUser) {
      const updatedUser = { ...currentUser, ...userData };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      return updatedUser;
    }
    return null;
  }
};

// ======== User Services ========
export const userService = {
  // Get all users (admin only)
  getAllUsers: () => apiService.get('/users'),
  
  // Get user by ID
  getUserById: (userId) => apiService.get(`/users/${userId}`),
  
  // Get current user profile (from /users/me endpoint)
  getCurrentUser: () => apiService.get('/users/me'),
  
  // Update current user profile
  updateProfile: (userData) => apiService.patch('/users/me', userData),
  
  // Update current user password
  updatePassword: (passwordData) => apiService.patch('/users/me/password', passwordData),
  
  // Update any user (admin only)
  updateUser: (userId, userData) => apiService.put(`/users/${userId}`, userData),
  
  // Delete user (admin only)
  deleteUser: (userId) => apiService.delete(`/users/${userId}`),
};

// ======== Task Services ========
export const taskService = {
  getAllTasks: () => apiService.get('/tasks'),
  getTaskById: (taskId) => apiService.get(`/tasks/${taskId}`),
  createTask: (taskData) => apiService.post('/tasks', taskData),
  updateTask: (taskId, taskData) => apiService.put(`/tasks/${taskId}`, taskData),
  deleteTask: (taskId) => apiService.delete(`/tasks/${taskId}`),
  updateTaskProgress: (taskId, progress) => apiService.patch(`/tasks/${taskId}/progress`, { progress }),
  updateTaskStatus: (taskId, status) => apiService.patch(`/tasks/${taskId}/status`, { status }),
};

// ======== Task Logs Services ========
export const taskLogsService = {
  getTaskLogs: (taskId) => apiService.get(`/task-logs/task/${taskId}`),
  createTaskLog: (logData) => apiService.post('/task-logs', logData),
  deleteTaskLog: (logId) => apiService.delete(`/task-logs/${logId}`),
  
  // Helper method for common log actions
  addActionLog: (taskId, action, note, performedBy) => {
    return apiService.post('/task-logs', {
      taskId: parseInt(taskId, 10),
      action,
      note,
      performedBy
    });
  }
};

// ======== Task Comments Services ========
export const taskCommentsService = {
  getTaskComments: (taskId) => apiService.get(`/task-comment/task/${taskId}`),
  createComment: (commentData) => apiService.post('/task-comment', commentData),
  updateComment: (commentId, commentData) => apiService.put(`/task-comment/${commentId}`, commentData),
  deleteComment: (commentId) => apiService.delete(`/task-comment/${commentId}`),
  
  // Helper method
  addComment: (taskId, comment, userId) => {
    return apiService.post('/task-comment', {
      taskId: parseInt(taskId, 10),
      comment,
      userId
    });
  }
};

// ======== Task Attachments Services ========
export const taskAttachmentsService = {
  getTaskAttachments: (taskId) => apiService.get(`/task-attachments/${taskId}`),

  uploadAttachment: (taskId, files) => {
    const formData = new FormData();

    if (Array.isArray(files)) {
      files.forEach(file => formData.append('files', file));
    } else {
      formData.append('files', files);
    }

    return apiService.upload(`/task-attachments/${taskId}`, formData);
  },

  deleteAttachment: (attachmentId) => apiService.delete(`/attachments/${attachmentId}`),

  // Get preview URL - untuk file yang bisa di-preview (images, pdf, etc.)
  getPreviewUrl: (attachmentId) => `${API_BASE_URL}/attachments/preview/${attachmentId}`,
  
  // Get download URL
  getDownloadUrl: (attachmentId, filename) => 
    `${API_BASE_URL}/attachments/download/${attachmentId}?filename=${encodeURIComponent(filename)}`,

  // Download file method
  downloadAttachment: (attachmentId, filename) => {
    return apiService.download(`/attachments/download/${attachmentId}`, filename);
  },

  // Get attachment info
  getAttachmentInfo: (attachmentId) => apiService.get(`/attachments/${attachmentId}`),
};

// ======== Project Services ========
export const projectService = {
  getAllProjects: () => apiService.get('/projects'),
  getProjectById: (projectId) => apiService.get(`/projects/${projectId}`),
  createProject: (projectData) => apiService.post('/projects', projectData),
  updateProject: (projectId, projectData) => apiService.put(`/projects/${projectId}`, projectData),
  deleteProject: (projectId) => apiService.delete(`/projects/${projectId}`),
  getProjectTasks: (projectId) => apiService.get(`/projects/${projectId}/tasks`),
};

export default apiService;