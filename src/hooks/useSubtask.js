import { useState, useEffect, useCallback } from 'react';
import { subtaskService } from '../services/subtaskService';

export const useSubtask = (taskId) => {
  const [subtasks, setSubtasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch subtasks
  const fetchSubtasks = useCallback(async () => {
    if (!taskId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await subtaskService.getSubtasksByTaskId(taskId);
      setSubtasks(data);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching subtasks:', err);
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  // Create subtask
  const createSubtask = async (subtaskData) => {
    setError(null);
    
    try {
      const newSubtask = await subtaskService.createSubtask({
        ...subtaskData,
        taskId: parseInt(taskId, 10)
      });
      
      setSubtasks(prev => [...prev, newSubtask]);
      return newSubtask;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Update subtask status
  const updateSubtaskStatus = async (subtaskId, status) => {
    setError(null);
    
    try {
      const updatedSubtask = await subtaskService.updateSubtaskStatus(subtaskId, status);
      
      setSubtasks(prev => 
        prev.map(subtask => 
          subtask.id === subtaskId 
            ? { ...subtask, status } 
            : subtask
        )
      );
      
      return updatedSubtask;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Delete subtask
  const deleteSubtask = async (subtaskId) => {
    setError(null);
    
    try {
      await subtaskService.deleteSubtask(subtaskId);
      setSubtasks(prev => prev.filter(subtask => subtask.id !== subtaskId));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Calculate progress
  const calculateProgress = useCallback(() => {
    if (subtasks.length === 0) return 0;
    
    const completed = subtasks.filter(s => s.status === 'done').length;
    return Math.round((completed / subtasks.length) * 100);
  }, [subtasks]);

  // Clear error
  const clearError = () => setError(null);

  // Initial fetch
  useEffect(() => {
    fetchSubtasks();
  }, [fetchSubtasks]);

  return {
    subtasks,
    loading,
    error,
    createSubtask,
    updateSubtaskStatus,
    deleteSubtask,
    refetch: fetchSubtasks,
    clearError,
    progress: calculateProgress()
  };
};