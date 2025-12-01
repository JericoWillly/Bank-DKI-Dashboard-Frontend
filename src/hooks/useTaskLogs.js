import { useState, useEffect } from 'react';
import { taskLogsService } from '../services/api';

export const useTaskLogs = (taskId) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchLogs = async () => {
    if (!taskId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await taskLogsService.getTaskLogs(taskId);
      setLogs(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const addLog = async (logData) => {
    setLoading(true);
    setError(null);
    
    try {
      const newLog = await taskLogsService.createTaskLog(logData);
      setLogs(prev => [...prev, newLog]);
      return newLog;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [taskId]);

  return {
    logs,
    loading,
    error,
    refetch: fetchLogs,
    addLog,
  };
};