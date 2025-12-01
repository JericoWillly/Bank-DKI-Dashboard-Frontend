// src/hooks/useTaskData.js
import { useState, useEffect, useCallback } from 'react';
import { 
  taskLogsService, 
  taskCommentsService, 
  taskAttachmentsService,
  authService 
} from '../services/api';

// ======== Task Logs Hook ========
export const useTaskLogs = (taskId) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchLogs = useCallback(async () => {
    if (!taskId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await taskLogsService.getTaskLogs(taskId);
      setLogs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching logs:', err);
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  const addLog = async (logData) => {
    setLoading(true);
    setError(null);
    
    try {
      await taskLogsService.createTaskLog(logData);
      await fetchLogs(); // Refresh logs after adding
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const addActionLog = async (action, note) => {
    const currentUser = authService.getCurrentUser();
    
    const logData = {
      taskId: parseInt(taskId, 10),
      action,
      note,
      performedBy: currentUser?.id
    };

    return addLog(logData);
  };

  const deleteLog = async (logId) => {
    setLoading(true);
    setError(null);
    
    try {
      await taskLogsService.deleteTaskLog(logId);
      await fetchLogs(); // Refresh logs after deleting
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  return {
    logs,
    loading,
    error,
    addLog,
    addActionLog,
    deleteLog,
    refetch: fetchLogs,
  };
};

// ======== Task Comments Hook ========
export const useTaskComments = (taskId) => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchComments = useCallback(async () => {
    if (!taskId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await taskCommentsService.getTaskComments(taskId);
      setComments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching comments:', err);
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  const addComment = async (commentData) => {
    setLoading(true);
    setError(null);
    
    try {
      await taskCommentsService.createComment(commentData);
      await fetchComments(); // Refresh comments after adding
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const addCommentHelper = async (comment) => {
    const currentUser = authService.getCurrentUser();
    
    const commentData = {
      taskId: parseInt(taskId, 10),
      comment,
      userId: currentUser?.id
    };

    return addComment(commentData);
  };

  const updateComment = async (commentId, commentData) => {
    setLoading(true);
    setError(null);
    
    try {
      await taskCommentsService.updateComment(commentId, commentData);
      await fetchComments(); // Refresh comments after updating
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteComment = async (commentId) => {
    setLoading(true);
    setError(null);
    
    try {
      await taskCommentsService.deleteComment(commentId);
      await fetchComments(); // Refresh comments after deleting
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  return {
    comments,
    loading,
    error,
    addComment,
    addCommentHelper,
    updateComment,
    deleteComment,
    refetch: fetchComments,
  };
};

// ======== Task Attachments Hook (Improved version) ========
export const useTaskAttachments = (taskId) => {
  const [attachments, setAttachments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const fetchAttachments = useCallback(async () => {
    if (!taskId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await taskAttachmentsService.getTaskAttachments(taskId);
      setAttachments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching attachments:', err);
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  const uploadFiles = async (files) => {
    if (!files || (Array.isArray(files) && files.length === 0)) {
      throw new Error('No files selected');
    }

    setUploading(true);
    setError(null);
    setUploadProgress(0);
    
    try {
      const result = await taskAttachmentsService.uploadAttachment(taskId, files);
      setUploadProgress(100);
      await fetchAttachments(); // Refresh attachments list
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const deleteAttachment = async (attachmentId) => {
    setLoading(true);
    setError(null);
    
    try {
      await taskAttachmentsService.deleteAttachment(attachmentId);
      await fetchAttachments(); // Refresh attachments after deleting
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const downloadAttachment = async (attachmentId, filename) => {
    try {
      await taskAttachmentsService.downloadAttachment(attachmentId, filename);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Helper functions for URLs
  const getPreviewUrl = (attachment) => {
    if (!attachment) return null;
    
    // If attachment already has a full URL, use it
    if (attachment.path && attachment.path.startsWith('http')) {
      return attachment.path;
    }
    
    // Otherwise, construct the URL using the attachment ID
    return taskAttachmentsService.getPreviewUrl(attachment.id);
  };

  const getDownloadUrl = (attachment) => {
    if (!attachment) return null;
    
    // If attachment already has a full URL, use it
    if (attachment.path && attachment.path.startsWith('http')) {
      return attachment.path;
    }
    
    // Otherwise, construct the URL using the attachment ID
    return taskAttachmentsService.getDownloadUrl(attachment.id, attachment.filename);
  };

  // Helper to check if file is previewable
  const isPreviewable = (attachment) => {
    if (!attachment || !attachment.filename) return false;
    
    const ext = attachment.filename.toLowerCase().split('.').pop();
    const previewableTypes = ['jpg', 'jpeg', 'png', 'gif', 'pdf', 'txt', 'csv'];
    return previewableTypes.includes(ext);
  };

  // Helper to get file type icon
  const getFileIcon = (attachment) => {
    if (!attachment || !attachment.filename) return 'file';
    
    const ext = attachment.filename.toLowerCase().split('.').pop();
    const iconMap = {
      pdf: 'file-text',
      doc: 'file-text',
      docx: 'file-text',
      xls: 'file-spreadsheet',
      xlsx: 'file-spreadsheet',
      ppt: 'presentation',
      pptx: 'presentation',
      jpg: 'image',
      jpeg: 'image',
      png: 'image',
      gif: 'image',
      zip: 'archive',
      rar: 'archive',
    };
    
    return iconMap[ext] || 'file';
  };

  useEffect(() => {
    fetchAttachments();
  }, [fetchAttachments]);

  return {
    attachments,
    loading,
    error,
    uploading,
    uploadProgress,
    uploadFiles,
    deleteAttachment,
    downloadAttachment,
    getPreviewUrl,
    getDownloadUrl,
    isPreviewable,
    getFileIcon,
    refetch: fetchAttachments,
  };
};

// ======== Combined Task Data Hook ========
export const useTaskData = (taskId) => {
  const logs = useTaskLogs(taskId);
  const comments = useTaskComments(taskId);
  const {
    attachments: attachmentArray,
    loading: attachmentLoading,
    error: attachmentError,
    ...otherAttachmentHelpers
  } = useTaskAttachments(taskId);
  
  return {
    logs,
    comments,
    attachments: attachmentArray, // ← hanya array
    attachmentMeta: otherAttachmentHelpers, // ← kalau kamu butuh upload, delete dll
    isLoading: logs.loading || comments.loading || attachmentLoading,
    hasError: logs.error || comments.error || attachmentError,
    refetchAll: async () => {
      try {
        await Promise.all([
          logs.refetch(),
          comments.refetch(),
          otherAttachmentHelpers.refetch,
        ]);
      } catch (error) {
        console.error('Error refetching all data:', error);
      }
    },
  };
  

  const isLoading = logs.loading || comments.loading || attachments.loading;
  const hasError = logs.error || comments.error || attachments.error;

  const refetchAll = async () => {
    try {
      await Promise.all([
        logs.refetch(),
        comments.refetch(),
        attachments.refetch(),
      ]);
    } catch (error) {
      console.error('Error refetching all data:', error);
    }
  };

  return {
    logs,
    comments,
    attachments,
    isLoading,
    hasError,
    refetchAll,
  };
};