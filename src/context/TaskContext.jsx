// src/contexts/TaskContext.jsx
import React, { createContext, useContext, useReducer, useEffect } from 'react';

// Initial state
const initialState = {
  tasks: [],
  loading: false,
  error: null,
  selectedTask: null,
  filter: {
    status: 'all', // all, pending, in_progress, completed
    priority: 'all', // all, low, medium, high
    menuId: null
  }
};

// Action types
const actionTypes = {
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  SET_TASKS: 'SET_TASKS',
  ADD_TASK: 'ADD_TASK',
  UPDATE_TASK: 'UPDATE_TASK',
  DELETE_TASK: 'DELETE_TASK',
  SELECT_TASK: 'SELECT_TASK',
  SET_FILTER: 'SET_FILTER',
  CLEAR_ERROR: 'CLEAR_ERROR'
};

// Reducer
function taskReducer(state, action) {
  switch (action.type) {
    case actionTypes.SET_LOADING:
      return {
        ...state,
        loading: action.payload
      };
    
    case actionTypes.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        loading: false
      };
    
    case actionTypes.SET_TASKS:
      return {
        ...state,
        tasks: action.payload,
        loading: false,
        error: null
      };
    
    case actionTypes.ADD_TASK:
      return {
        ...state,
        tasks: [...state.tasks, action.payload],
        loading: false,
        error: null
      };
    
    case actionTypes.UPDATE_TASK:
      return {
        ...state,
        tasks: state.tasks.map(task => 
          task.id === action.payload.id ? action.payload : task
        ),
        selectedTask: state.selectedTask?.id === action.payload.id ? action.payload : state.selectedTask,
        loading: false,
        error: null
      };
    
    case actionTypes.DELETE_TASK:
      return {
        ...state,
        tasks: state.tasks.filter(task => task.id !== action.payload),
        selectedTask: state.selectedTask?.id === action.payload ? null : state.selectedTask,
        loading: false,
        error: null
      };
    
    case actionTypes.SELECT_TASK:
      return {
        ...state,
        selectedTask: action.payload
      };
    
    case actionTypes.SET_FILTER:
      return {
        ...state,
        filter: { ...state.filter, ...action.payload }
      };
    
    case actionTypes.CLEAR_ERROR:
      return {
        ...state,
        error: null
      };
    
    default:
      return state;
  }
}

// Create context
const TaskContext = createContext();

// Provider component
export function TaskProvider({ children }) {
  const [state, dispatch] = useReducer(taskReducer, initialState);

  // Actions
  const actions = {
    setLoading: (loading) => {
      dispatch({ type: actionTypes.SET_LOADING, payload: loading });
    },

    setError: (error) => {
      dispatch({ type: actionTypes.SET_ERROR, payload: error });
    },

    setTasks: (tasks) => {
      dispatch({ type: actionTypes.SET_TASKS, payload: tasks });
    },

    addTask: (task) => {
      const newTask = {
        ...task,
        id: task.id || Date.now().toString(),
        status: task.status || 'pending',
        priority: task.priority || 'medium',
        created_at: task.created_at || new Date().toISOString(),
        updated_at: task.updated_at || new Date().toISOString()
      };
      dispatch({ type: actionTypes.ADD_TASK, payload: newTask });
    },

    updateTask: (task) => {
      const updatedTask = {
        ...task,
        updated_at: new Date().toISOString()
      };
      dispatch({ type: actionTypes.UPDATE_TASK, payload: updatedTask });
    },

    deleteTask: (taskId) => {
      dispatch({ type: actionTypes.DELETE_TASK, payload: taskId });
    },

    selectTask: (task) => {
      dispatch({ type: actionTypes.SELECT_TASK, payload: task });
    },

    setFilter: (filter) => {
      dispatch({ type: actionTypes.SET_FILTER, payload: filter });
    },

    clearError: () => {
      dispatch({ type: actionTypes.CLEAR_ERROR });
    },

    // Async actions for API calls
    fetchTasks: async (menuId = null) => {
      try {
        actions.setLoading(true);
        const url = menuId ? `/api/menus/${menuId}/tasks` : '/api/tasks';
        // Replace with actual API call
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch tasks');
        const tasks = await response.json();
        actions.setTasks(tasks);
      } catch (error) {
        actions.setError(error.message);
      }
    },

    createTask: async (taskData) => {
      try {
        actions.setLoading(true);
        // Replace with actual API call
        const response = await fetch('/api/tasks', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(taskData),
        });
        if (!response.ok) throw new Error('Failed to create task');
        const newTask = await response.json();
        actions.addTask(newTask);
        return newTask;
      } catch (error) {
        actions.setError(error.message);
        throw error;
      }
    },

    updateTaskAsync: async (taskId, taskData) => {
      try {
        actions.setLoading(true);
        // Replace with actual API call
        const response = await fetch(`/api/tasks/${taskId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(taskData),
        });
        if (!response.ok) throw new Error('Failed to update task');
        const updatedTask = await response.json();
        actions.updateTask(updatedTask);
        return updatedTask;
      } catch (error) {
        actions.setError(error.message);
        throw error;
      }
    },

    deleteTaskAsync: async (taskId) => {
      try {
        actions.setLoading(true);
        // Replace with actual API call
        const response = await fetch(`/api/tasks/${taskId}`, {
          method: 'DELETE',
        });
        if (!response.ok) throw new Error('Failed to delete task');
        actions.deleteTask(taskId);
      } catch (error) {
        actions.setError(error.message);
        throw error;
      }
    },

    // Helper functions
    getTasksByMenu: (menuId) => {
      return state.tasks.filter(task => task.menuId === menuId);
    },

    getFilteredTasks: () => {
      return state.tasks.filter(task => {
        const statusMatch = state.filter.status === 'all' || task.status === state.filter.status;
        const priorityMatch = state.filter.priority === 'all' || task.priority === state.filter.priority;
        const menuMatch = !state.filter.menuId || task.menuId === state.filter.menuId;
        
        return statusMatch && priorityMatch && menuMatch;
      });
    },

    getTaskStats: () => {
      const tasks = state.tasks;
      return {
        total: tasks.length,
        pending: tasks.filter(task => task.status === 'pending').length,
        inProgress: tasks.filter(task => task.status === 'in_progress').length,
        completed: tasks.filter(task => task.status === 'completed').length,
        highPriority: tasks.filter(task => task.priority === 'high').length
      };
    }
  };

  // Load initial data
  useEffect(() => {
    // Initialize with empty data - will be loaded from API or user input
    actions.setTasks([]);
  }, []);

  const value = {
    ...state,
    ...actions
  };

  return (
    <TaskContext.Provider value={value}>
      {children}
    </TaskContext.Provider>
  );
}

// Custom hook to use task context
export function useTask() {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTask must be used within a TaskProvider');
  }
  return context;
}

export default TaskContext;