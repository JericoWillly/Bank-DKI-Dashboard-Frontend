import { useState, useEffect } from 'react';
import { subtaskService } from '../services/subtaskService';

export const useSubtaskCounts = (tasks) => {
  const [subtaskCounts, setSubtaskCounts] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchSubtaskCounts = async () => {
      if (!tasks || tasks.length === 0) return;

      setLoading(true);
      
      try {
        const counts = {};
        
        // Fetch subtasks for all tasks in parallel
        const subtaskPromises = tasks.map(task => 
          subtaskService.getSubtasksByTaskId(task.id)
            .then(subtasks => ({
              taskId: task.id,
              subtasks
            }))
            .catch(() => ({
              taskId: task.id,
              subtasks: []
            }))
        );

        const results = await Promise.all(subtaskPromises);
        
        results.forEach(({ taskId, subtasks }) => {
          counts[taskId] = {
            total: subtasks.length,
            completed: subtasks.filter(s => s.status === 'done').length,
            pending: subtasks.filter(s => s.status === 'todo').length
          };
        });

        setSubtaskCounts(counts);
      } catch (error) {
        console.error('Error fetching subtask counts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSubtaskCounts();
  }, [tasks]);

  const getSubtaskCount = (taskId) => {
    return subtaskCounts[taskId] || { total: 0, completed: 0, pending: 0 };
  };

  const refreshSubtaskCount = async (taskId) => {
    try {
      const subtasks = await subtaskService.getSubtasksByTaskId(taskId);
      setSubtaskCounts(prev => ({
        ...prev,
        [taskId]: {
          total: subtasks.length,
          completed: subtasks.filter(s => s.status === 'done').length,
          pending: subtasks.filter(s => s.status === 'todo').length
        }
      }));
    } catch (error) {
      console.error('Error refreshing subtask count:', error);
    }
  };

  return {
    subtaskCounts,
    loading,
    getSubtaskCount,
    refreshSubtaskCount
  };
};