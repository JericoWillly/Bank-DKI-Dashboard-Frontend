// src/services/taskService.js

import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000',
  withCredentials: true,
});

// Interceptor untuk inject token Authorization
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ===== CRUD TASK =====

// Fetch semua tasks
export async function fetchTasks() {
  const response = await api.get('/tasks');
  return response.data;
}

// Fetch task by ID
export async function fetchTaskById(id) {
  const response = await api.get(`/tasks/${id}`);
  return response.data;
}

// Fetch task progress details (including subtask breakdown)
export async function fetchTaskProgressDetails(id) {
  const response = await api.get(`/tasks/${id}/progress-details`);
  return response.data;
}

// Create task baru (progress will be automatically calculated)
export async function createTask(data) {
  // Remove any manual progress from the data
  const { progress, calculatedProgress, ...cleanData } = data;
  
  const response = await api.post('/tasks', cleanData);
  return response.data;
}

// Update task (progress will be automatically recalculated)
export async function updateTask(id, data) {
  // Remove any manual progress from the data
  const { progress, calculatedProgress, ...cleanData } = data;
  
  const response = await api.patch(`/tasks/${id}`, cleanData);
  return response.data;
}

// Force recalculate task progress (for debugging/maintenance)
export async function recalculateTaskProgress(id) {
  const response = await api.patch(`/tasks/${id}/recalculate-progress`);
  return response.data;
}

// Delete task
export async function deleteTask(id) {
  const response = await api.delete(`/tasks/${id}`);
  return response.data;
}

// ===== CALENDAR SPECIFIC FUNCTIONS =====

// Fetch semua tasks untuk calendar (alias untuk fetchTasks)
export async function getAllTasks() {
  try {
    return await fetchTasks();
  } catch (error) {
    console.error('Error fetching tasks:', error);
    throw new Error('Failed to fetch tasks');
  }
}

// Transform task data untuk FullCalendar format
export function transformTasksForCalendar(tasks) {
  return tasks.map(task => {
    // Gunakan deadline sebagai tanggal event
    const eventDate = new Date(task.deadline);
    
    // Tentukan warna berdasarkan status
    let backgroundColor = '#3B82F6'; // default blue
    let borderColor = '#2563EB';
    
    switch (task.status) {
      case 'completed':
        backgroundColor = '#10B981'; // green
        borderColor = '#059669';
        break;
      case 'in_progress':
        backgroundColor = '#F59E0B'; // yellow/orange
        borderColor = '#D97706';
        break;
      case 'todo':
        backgroundColor = '#6B7280'; // gray
        borderColor = '#4B5563';
        break;
      default:
        backgroundColor = '#3B82F6';
        borderColor = '#2563EB';
    }

    return {
      id: task.id.toString(),
      title: task.title,
      start: task.deadline,
      allDay: true, // Karena deadline biasanya tanggal penuh
      backgroundColor,
      borderColor,
      extendedProps: {
        description: task.description,
        progress: task.progress, // This will be calculated progress from subtasks
        status: task.status,
        user: task.user,
        menu: task.menu,
        created_at: task.created_at,
        updated_at: task.updated_at
      }
    };
  });
}

// Fetch tasks yang sudah di-transform untuk calendar
export async function getTasksForCalendar() {
  try {
    const tasks = await getAllTasks();
    return transformTasksForCalendar(tasks);
  } catch (error) {
    console.error('Error getting tasks for calendar:', error);
    throw error;
  }
}

// ===== UTILITY FUNCTIONS =====

// Calculate progress from subtasks (client-side helper)
export function calculateProgressFromSubtasks(subtasks) {
  if (!subtasks || subtasks.length === 0) return 0;
  
  const completed = subtasks.filter(s => s.status === 'done' || s.is_completed === true).length;
  return Math.round((completed / subtasks.length) * 100);
}

// Get task status color for UI
export function getTaskStatusColor(status) {
  switch (status) {
    case 'todo':
      return {
        bg: 'bg-gray-100',
        text: 'text-gray-800',
        border: 'border-gray-200'
      };
    case 'in_progress':
      return {
        bg: 'bg-blue-100',
        text: 'text-blue-800',
        border: 'border-blue-200'
      };
    case 'completed':
      return {
        bg: 'bg-green-100',
        text: 'text-green-800',
        border: 'border-green-200'
      };
    default:
      return {
        bg: 'bg-gray-100',
        text: 'text-gray-800',
        border: 'border-gray-200'
      };
  }
}

export default api;