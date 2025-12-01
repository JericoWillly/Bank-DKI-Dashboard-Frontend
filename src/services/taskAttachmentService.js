import apiService from './api';

export const taskAttachmentsService = {
  getTaskAttachments: (taskId) => apiService.get(`/task-attachments/${taskId}`),

  uploadAttachment: (taskId, files) => {
    const formData = new FormData();
    if (Array.isArray(files)) {
      files.forEach(file => formData.append('files', file));
    } else {
      formData.append('files', files);
    }
    return apiService.post(`/task-attachments/${taskId}`, formData);
  },

  deleteAttachment: (attachmentId) => 
    apiService.delete(`/task-attachments/delete/${attachmentId}`),
};
