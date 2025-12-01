import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchTaskById } from "../services/taskService";
import { useTaskData } from '../hooks/useTaskData';
import useTaskAttachments from '../hooks/useTaskAttachments';
import { useSubtask } from '../hooks/useSubtask';
import { baseURL } from '../config';
import { 
  ArrowLeft, 
  Calendar, 
  CheckCircle, 
  Circle, 
  Play, 
  FileText, 
  MessageCircle, 
  Paperclip,
  Upload,
  Send,
  Eye,
  Download,
  Plus,
  X,
  CheckSquare
} from 'lucide-react';
import SubtaskList from '../components/Task/SubtaskList';

export default function TaskDetail() {

  const { taskId: id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('logs');
  const [newComment, setNewComment] = useState('');
  const [newLogContent, setNewLogContent] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  
  // Preview modal state
  const [previewModal, setPreviewModal] = useState({
    isOpen: false,
    attachment: null,
    previewUrl: ''
  });
  
  // Use your custom hooks
  const { logs, comments, isLoading, hasError, refetchAll } = useTaskData(id);

  const {
    attachments,
    meta,
    loading: attachmentLoading,
    error: attachmentError,
    uploading,
    refetch,
    uploadFiles
  } = useTaskAttachments(id);

  // Add subtask hook
  const {
    subtasks,
    loading: subtaskLoading,
    error: subtaskError,
    createSubtask,
    updateSubtaskStatus,
    deleteSubtask,
    refetch: refetchSubtasks,
    clearError: clearSubtaskError,
    progress: subtaskProgress
  } = useSubtask(id);

  // FIX: Update task progress when subtasks change - Fixed dependency array
  useEffect(() => {
    // Only update if we have subtasks and the progress is different
    if (task && subtasks.length > 0 && task.progress !== subtaskProgress) {
      setTask(prev => ({
        ...prev,
        progress: subtaskProgress
      }));
    }
  }, [subtaskProgress, subtasks.length]); // Removed 'task' from dependencies to prevent infinite loop
 
  
  const getStatusIcon = (status) => {
    switch (status) {
      case 'todo': return <Circle className="w-4 h-4" />;
      case 'in_progress': return <Play className="w-4 h-4" />;
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      default: return <Circle className="w-4 h-4" />;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
  
    const user = JSON.parse(localStorage.getItem("user"));
  
    try {
      const payload = {
        comment: newComment,
        taskId: parseInt(id, 10),
        userId: user?.id,
      };
      console.log("Sending comment payload:", payload);
  
      await comments.addComment(payload);
      setNewComment('');
      await comments.refetch();
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };
  
  const handleAddLog = async () => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!newLogContent.trim()) return;
  
    const payload = {
      action: "Add Log",
      note: newLogContent,
      taskId: parseInt(id, 10),
      performedBy: user?.id
    };
  
    try {
      await logs.addLog(payload);
      setNewLogContent('');
    } catch (error) {
      console.error('Error adding log:', error);
    }
  };

  const handleFileUpload = async () => {
    if (selectedFiles.length === 0) {
      console.warn('No files selected');
      return;
    }
    
    try {
      console.log('Starting file upload with files:', selectedFiles);
      
      // Pastikan files adalah array dan tidak kosong
      const filesToUpload = Array.from(selectedFiles);
      console.log('Files to upload:', filesToUpload.map(f => f.name));
      
      await uploadFiles(filesToUpload);
      
      // Reset state after successful upload
      setSelectedFiles([]);
      
      // Reset file input
      const fileInput = document.getElementById('file-upload');
      if (fileInput) fileInput.value = '';
      
      console.log('Upload successful, refreshing data...');
    } catch (error) {
      console.error('Error uploading files:', error);
      // Error sudah dihandle di hook, tidak perlu throw lagi
    }
  };

  const handleFileSelect = (event) => {
    setSelectedFiles(Array.from(event.target.files));
  };

  // Handle preview modal
  const handlePreviewAttachment = (attachment) => {
    const filename = attachment.path?.split('/').pop() || attachment.filename;
    const previewUrl = `${baseURL}/task-attachments/files/${filename}`;
    
    setPreviewModal({
      isOpen: true,
      attachment,
      previewUrl
    });
  };

  const closePreviewModal = () => {
    setPreviewModal({
      isOpen: false,
      attachment: null,
      previewUrl: ''
    });
  };

  // Get file extension for preview type detection
  const getFileExtension = (filename) => {
    return filename?.split('.').pop()?.toLowerCase() || '';
  };

  const isImageFile = (filename) => {
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg'];
    return imageExtensions.includes(getFileExtension(filename));
  };

  const isPdfFile = (filename) => {
    return getFileExtension(filename) === 'pdf';
  };

  useEffect(() => {
    const fetchTask = async () => {
      try {
        const data = await fetchTaskById(id);
        setTask(data);
      } catch (error) {
        console.error('Error fetching task:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [id]);

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  if (!task) {
    return <div className="p-6 text-red-500">Task tidak ditemukan.</div>;
  }

  // Calculate display progress - prioritize subtask progress if subtasks exist
  const displayProgress = subtasks.length > 0 ? subtaskProgress : task.progress;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <button onClick={() => navigate(-1)} className="text-sm text-orange-600 mb-4 flex items-center">
        <ArrowLeft className="w-4 h-4 mr-1" /> Kembali
      </button>

      {/* Task Header */}
      <div className="bg-white shadow rounded-lg p-6 border border-orange-200 mb-6">
        <h2 className="text-2xl font-bold mb-2 flex items-center space-x-2">
          {getStatusIcon(task.status)} <span>{task.title}</span>
        </h2>

        <div className="text-sm text-slate-600 mb-4">
          Status: <span className="capitalize">{task.status.replace('_', ' ')}</span>
        </div>

        <div className="mb-4 text-slate-700 space-y-2">
          {task.description.split('\n').map((para, index) => (
            <p key={index}>{para}</p>
          ))}
        </div>

        <div className="flex items-center space-x-2 text-sm text-slate-500 mb-2">
          <Calendar className="w-4 h-4" />
          <span>Deadline: {formatDate(task.deadline)}</span>
        </div>

        <div className="text-sm text-slate-500">
          Progress: {displayProgress}%
          <div className="mt-1 bg-gray-200 h-2 rounded-full">
            <div
              className="h-2 rounded-full bg-orange-500"
              style={{ width: `${displayProgress}%` }}
            ></div>
          </div>
          {subtasks.length > 0 && (
            <div className="mt-1 text-xs text-gray-500">
              Progress calculated from subtasks ({subtasks.filter(s => s.status === 'done').length}/{subtasks.length} completed)
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white shadow rounded-lg border border-orange-200">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex">
            <button
              className={`py-2 px-4 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                activeTab === 'logs'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
              onClick={() => setActiveTab('logs')}
            >
              <FileText className="w-4 h-4" />
              <span>Logs ({logs.logs.length})</span>
            </button>
            <button
              className={`py-2 px-4 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                activeTab === 'comments'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
              onClick={() => setActiveTab('comments')}
            >
              <MessageCircle className="w-4 h-4" />
              <span>Comments ({comments.comments.length})</span>
            </button>
            <button
              className={`py-2 px-4 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                activeTab === 'attachments'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
              onClick={() => setActiveTab('attachments')}
            >
              <Paperclip className="w-4 h-4" />
              <span>Attachments ({attachments?.length || 0})</span>
            </button>
            <button
              className={`py-2 px-4 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                activeTab === 'subtasks'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
              onClick={() => setActiveTab('subtasks')}
            >
              <CheckSquare className="w-4 h-4" />
              <span>Subtasks ({subtasks.length})</span>
            </button>
          </nav>
        </div>

        <div className="p-6">
          {/* Logs Tab */}
          {activeTab === 'logs' && (
            <div>
              <div className="mb-4">
                <div className="flex space-x-2">
                  <textarea
                    value={newLogContent}
                    onChange={(e) => setNewLogContent(e.target.value)}
                    placeholder="Add a new log entry..."
                    className="flex-1 p-2 border border-gray-300 rounded-md resize-none"
                    rows="3"
                  />
                  <button
                    onClick={handleAddLog}
                    disabled={!newLogContent.trim() || logs.loading}
                    className="px-4 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Log</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {logs.loading && <div className="text-center py-4">Loading logs...</div>}
                {logs.error && <div className="text-red-500 py-4">Error: {logs.error}</div>}
                {logs.logs.map((log) => (
                  <div key={log.id} className="bg-gray-50 p-4 rounded-md">
                    <p className="text-gray-700 mb-2">{log.note}</p>
                    <div className="text-xs text-gray-500">
                      {formatDate(log.created_at)}
                      {log.performed_by?.username && ` • by ${log.performed_by.username}`}
                    </div>
                  </div>
                ))}
                {logs.logs.length === 0 && !logs.loading && (
                  <div className="text-center py-8 text-gray-500">No logs yet</div>
                )}
              </div>
            </div>
          )}

          {/* Comments Tab */}
          {activeTab === 'comments' && (
            <div>
              <div className="mb-4">
                <div className="flex space-x-2">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Add a comment..."
                    className="flex-1 p-2 border border-gray-300 rounded-md resize-none"
                    rows="3"
                  />
                  <button
                    onClick={handleAddComment}
                    disabled={!newComment.trim() || comments.loading}
                    className="px-4 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {comments.loading && <div className="text-center py-4">Loading comments...</div>}
                {comments.error && <div className="text-red-500 py-4">Error: {comments.error}</div>}
                {comments.comments.map((comment) => (
                  <div key={comment.id} className="bg-gray-50 p-4 rounded-md">
                    <p className="text-gray-700 mb-2">{comment.comment}</p>
                    <div className="text-xs text-gray-500">
                      {formatDate(comment.created_at)}
                      {comment.user.name && ` • by ${comment.user.name}`}
                    </div>
                  </div>
                ))}
                {comments.comments.length === 0 && !comments.loading && (
                  <div className="text-center py-8 text-gray-500">No comments yet</div>
                )}
              </div>
            </div>
          )}

          {/* Attachments Tab */}
          {activeTab === 'attachments' && (
            <div>
              {/* Upload Form */}
              <div className="mb-4">
                <div className="flex space-x-2 items-end">
                  <div className="flex-1">
                    <input
                      id="file-upload"
                      type="file"
                      name="files"
                      multiple
                      onChange={handleFileSelect}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
                    />
                  </div>
                  <button
                    onClick={handleFileUpload}
                    disabled={selectedFiles.length === 0 || uploading}
                    className="px-4 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    <Upload className="w-4 h-4" />
                    <span>{uploading ? 'Uploading...' : 'Upload'}</span>
                  </button>
                </div>

                {selectedFiles.length > 0 && (
                  <div className="mt-2 text-sm text-gray-600">
                    Selected: {selectedFiles.map(f => f.name).join(', ')}
                  </div>
                )}
              </div>

              {/* Error Display - Fixed rendering issue */}
              {attachmentError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                  <div className="text-red-700 text-sm">
                    {typeof attachmentError === 'string' ? attachmentError : 'An error occurred'}
                  </div>
                </div>
              )}

              {/* Attachment List */}
              <div className="space-y-3">
                {attachmentLoading && (
                  <div className="text-center py-4">Loading attachments...</div>
                )}

                {!attachmentLoading && !attachmentError && Array.isArray(attachments) && attachments.length > 0 ? (
                  attachments.map((attachment) => {
                    const filename = attachment.path?.split('/').pop() || attachment.filename;
                    
                    return (
                      <div
                        key={attachment.id}
                        className="bg-white shadow-sm border rounded-md px-4 py-3 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-gray-500" />
                          <div>
                            <div className="font-medium text-gray-800">
                              {attachment.filename || attachment.original_name || 'Unknown file'}
                            </div>
                            <div className="text-xs text-gray-500">
                              {attachment.file_size && `${(attachment.file_size / 1024).toFixed(1)} KB • `}
                              {attachment.created_at && formatDate(attachment.created_at)}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <button
                            onClick={() => handlePreviewAttachment(attachment)}
                            className="text-blue-600 hover:underline flex items-center space-x-1 text-sm"
                          >
                            <Eye className="w-4 h-4" />
                            <span>Preview</span>
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  !attachmentLoading && (!attachments || attachments.length === 0) && (
                    <div className="text-center py-8 text-gray-500">No attachments yet</div>
                  )
                )}
              </div>
            </div>
          )}

          {/* Subtasks Tab */}
          {activeTab === 'subtasks' && (
            <div>
              <SubtaskList
                subtasks={subtasks}
                loading={subtaskLoading}
                error={subtaskError}
                onCreateSubtask={createSubtask}
                onUpdateStatus={updateSubtaskStatus}
                onDeleteSubtask={deleteSubtask}
                progress={subtaskProgress}
              />
            </div>
          )}
        </div>
      </div>

      {/* Preview Modal */}
      {previewModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl max-h-[90vh] w-full flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-semibold text-gray-800">
                {previewModal.attachment?.filename || previewModal.attachment?.original_name || 'File Preview'}
              </h3>
              <button
                onClick={closePreviewModal}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 p-4 overflow-auto">
              {isImageFile(previewModal.attachment?.filename || previewModal.attachment?.original_name) ? (
                <div className="flex justify-center">
                  <img
                    src={previewModal.previewUrl}
                    alt="Preview"
                    className="max-w-full max-h-full object-contain"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'block';
                    }}
                  />
                  <div className="text-center text-gray-500 py-8 hidden">
                    Unable to preview this image
                  </div>
                </div>
              ) : isPdfFile(previewModal.attachment?.filename || previewModal.attachment?.original_name) ? (
                <iframe
                  src={previewModal.previewUrl}
                  className="w-full h-96"
                  title="PDF Preview"
                />
              ) : (
                <div className="text-center text-gray-500 py-8">
                  <FileText className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <p className="mb-4">Preview not available for this file type</p>
                  <a
                    href={previewModal.previewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 text-blue-600 hover:underline"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download File</span>
                  </a>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t flex justify-between items-center">
              <div className="text-sm text-gray-500">
                {previewModal.attachment?.file_size && 
                  `Size: ${(previewModal.attachment.file_size / 1024).toFixed(1)} KB`
                }
                {previewModal.attachment?.created_at && 
                  ` • Uploaded: ${formatDate(previewModal.attachment.created_at)}`
                }
              </div>
              <a
                href={previewModal.previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-2 px-4 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600"
              >
                <Download className="w-4 h-4" />
                <span>Download</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Error Display */}
      {hasError && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
          <div className="text-red-700">
            There was an error loading some data. Please try refreshing.
            <button
              onClick={refetchAll}
              className="ml-2 text-red-600 underline hover:text-red-800"
            >
              Retry
            </button>
          </div>
        </div>
      )}
    </div>
  );
}