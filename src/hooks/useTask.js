import { useState, useEffect, useCallback } from 'react';
import {
  fetchTasks,
  createTask,
  updateTask,
  deleteTask,
} from '../services/taskService';

// Import fungsi untuk calendar
import { getTasksForCalendar } from '../services/taskService';

export function useTask() {
  const [tasks, setTasks] = useState([]);
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load semua task dari backend
  const loadTasks = async () => {
    setLoading(true);
    try {
      const data = await fetchTasks();
      setTasks(data);
      
      // Juga update calendar events
      const events = await getTasksForCalendar();
      setCalendarEvents(events);
      
      setError(null);
    } catch (err) {
      console.error('Error fetching tasks:', err);
      setError('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  // Create task - progress will be automatically calculated
  const handleCreate = async (newTask) => {
    setLoading(true);
    try {
      // Remove progress from task data - backend will handle it
      const { progress, ...taskData } = newTask;
      
      const created = await createTask(taskData);
      setTasks(prev => [...prev, created]);
      
      // Refresh calendar events after create
      await loadTasks();
      
      setError(null);
    } catch (err) {
      console.error('Create error:', err);
      setError('Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  // Update task - backend will automatically recalculate progress
  const handleUpdate = async (id, updatedTask) => {
    setLoading(true);
    try {
      // Remove progress from update data - backend will recalculate automatically
      const { progress, calculatedProgress, ...taskData } = updatedTask;
      
      const updated = await updateTask(id, taskData);
      setTasks(prev => prev.map(task => (task.id === id ? updated : task)));
      
      // Refresh calendar events after update
      await loadTasks();
      
      setError(null);
    } catch (err) {
      console.error('Update error:', err);
      setError('Failed to update task');
    } finally {
      setLoading(false);
    }
  };

  // Delete task
  const handleDelete = async (id) => {
    setLoading(true);
    try {
      await deleteTask(id);
      setTasks(prev => prev.filter(task => task.id !== id));
      
      // Refresh calendar events after delete
      await loadTasks();
      
      setError(null);
    } catch (err) {
      console.error('Delete error:', err);
      setError('Failed to delete task');
    } finally {
      setLoading(false);
    }
  };

  // Calendar-specific functions
  const fetchCalendarEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const events = await getTasksForCalendar();
      setCalendarEvents(events);
    } catch (err) {
      console.error('Error fetching calendar events:', err);
      setError(err.message || 'Failed to fetch calendar events');
    } finally {
      setLoading(false);
    }
  }, []);

  // Get task by ID
  const getTaskById = useCallback((taskId) => {
    return tasks.find(task => task.id === parseInt(taskId, 10));
  }, [tasks]);

  // Get tasks by status
  const getTasksByStatus = useCallback((status) => {
    return tasks.filter(task => task.status === status);
  }, [tasks]);

  // Get overdue tasks
  const getOverdueTasks = useCallback(() => {
    const now = new Date();
    return tasks.filter(task => {
      const deadline = new Date(task.deadline);
      return deadline < now && task.status !== 'completed';
    });
  }, [tasks]);

  // Get tasks with subtasks (helper function)
  const getTasksWithSubtasks = useCallback((subtaskData) => {
    return tasks.filter(task => 
      subtaskData[task.id] && subtaskData[task.id].length > 0
    );
  }, [tasks]);

  // Calculate task progress from subtasks (read-only calculation)
  const calculateTaskProgressFromSubtasks = useCallback((taskId, subtasks) => {
    if (!subtasks || subtasks.length === 0) return 0;
    
    const completed = subtasks.filter(s => s.status === 'done').length;
    return Math.round((completed / subtasks.length) * 100);
  }, []);

  // Get tasks statistics with subtask-aware progress
  const getTasksStats = useCallback((subtaskData = {}) => {
    const total = tasks.length;
    const completed = tasks.filter(task => task.status === 'completed').length;
    const inProgress = tasks.filter(task => task.status === 'in_progress').length;
    const todo = tasks.filter(task => task.status === 'todo').length;
    const overdue = getOverdueTasks().length;
    const withSubtasks = getTasksWithSubtasks(subtaskData).length;

    // Calculate average progress considering subtasks
    let totalProgress = 0;
    tasks.forEach(task => {
      const taskSubtasks = subtaskData[task.id];
      if (taskSubtasks && taskSubtasks.length > 0) {
        totalProgress += calculateTaskProgressFromSubtasks(task.id, taskSubtasks);
      } else {
        totalProgress += task.progress || 0;
      }
    });
    
    const averageProgress = total > 0 ? Math.round(totalProgress / total) : 0;

    return {
      total,
      completed,
      inProgress,
      todo,
      overdue,
      withSubtasks,
      averageProgress,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
    };
  }, [tasks, getOverdueTasks, getTasksWithSubtasks, calculateTaskProgressFromSubtasks]);

  // Refresh tasks after subtask changes (useful when called from subtask components)
  const refreshTasksAfterSubtaskChange = useCallback(async () => {
    await loadTasks();
  }, []);

  const clearError = () => setError(null);

  return {
    tasks,
    loading,
    error,
    createTask: handleCreate,
    updateTask: handleUpdate,
    deleteTask: handleDelete,
    clearError,
    
    // Additional properties untuk calendar
    calendarEvents,
    fetchCalendarEvents,
    refreshTasks: loadTasks,
    refreshTasksAfterSubtaskChange, // New method for subtask changes
    getTaskById,
    getTasksByStatus,
    getOverdueTasks,
    getTasksStats,
    
    // Helper functions (read-only)
    calculateTaskProgressFromSubtasks,
    getTasksWithSubtasks
  };
}

export default useTask;