const API_BASE_URL = 'http://localhost:3000';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Something went wrong');
  }
  return response.json();
};

export const subtaskService = {
  // Get subtasks by task ID
  getSubtasksByTaskId: async (taskId) => {
    const response = await fetch(`${API_BASE_URL}/subtasks?taskId=${taskId}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Create new subtask
  createSubtask: async (subtaskData) => {
    const response = await fetch(`${API_BASE_URL}/subtasks`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(subtaskData)
    });
    return handleResponse(response);
  },

  // Update subtask status
  updateSubtaskStatus: async (subtaskId, status) => {
    const response = await fetch(`${API_BASE_URL}/subtasks/${subtaskId}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status })
    });
    return handleResponse(response);
  },

  // Delete subtask
  deleteSubtask: async (subtaskId) => {
    const response = await fetch(`${API_BASE_URL}/subtasks/${subtaskId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};