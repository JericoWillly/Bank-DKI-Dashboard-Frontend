import { useEffect, useState } from 'react';
// Import dari api.js yang sudah ada
import { taskAttachmentsService } from '../services/api';

export default function useTaskAttachments(taskId) {
  const [attachments, setAttachments] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);

  const fetchAttachments = async () => {
    if (!taskId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await taskAttachmentsService.getTaskAttachments(taskId);
      setAttachments(response?.data || response || []);
      setMeta(response?.meta || null);
    } catch (err) {
      console.error('Error fetching attachments:', err);
      setError(err.message || 'Failed to fetch attachments');
    } finally {
      setLoading(false);
    }
  };

  const uploadFiles = async (files) => {
    if (!files || files.length === 0) {
      throw new Error('No files provided');
    }

    setUploading(true);
    setError(null);
    
    try {
      console.log('Uploading files:', files);
      await taskAttachmentsService.uploadAttachment(taskId, files);
      await fetchAttachments(); // refresh setelah upload
    } catch (err) {
      console.error('Error uploading files:', err);
      const errorMessage = err.message || 'Failed to upload files';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    if (taskId) {
      fetchAttachments();
    }
  }, [taskId]);

  return {
    attachments,
    meta,
    loading,
    error,
    uploading,
    refetch: fetchAttachments,
    uploadFiles,
  };
}