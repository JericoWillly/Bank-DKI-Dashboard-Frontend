import { useState, useEffect } from 'react';
import { taskCommentsService } from '../services/api';

export const useTaskComments = (taskId) => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchComments = async () => {
    if (!taskId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await taskCommentsService.getTaskComments(taskId);
      setComments(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const addComment = async (commentData) => {
    setLoading(true);
    setError(null);
    
    try {
      const newComment = await taskCommentsService.createComment(commentData);
      setComments(prev => [...prev, newComment]);
      return newComment;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [taskId]);

  return {
    comments,
    loading,
    error,
    refetch: fetchComments,
    addComment,
  };
};