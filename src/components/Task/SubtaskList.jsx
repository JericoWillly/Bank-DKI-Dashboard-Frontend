// components/Task/SubtaskList.js
import React, { useState } from 'react';
import { 
  Plus, 
  CheckCircle2, 
  Circle, 
  Trash2, 
  Clock,
  X,
  Check
} from 'lucide-react';

const SubtaskList = ({ 
  subtasks, 
  loading, 
  error, 
  onCreateSubtask, 
  onUpdateStatus, 
  onDeleteSubtask,
  progress 
}) => {
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [isAddingSubtask, setIsAddingSubtask] = useState(false);

  const handleAddSubtask = async () => {
    if (!newSubtaskTitle.trim()) return;
    
    try {
      await onCreateSubtask({
        title: newSubtaskTitle,
        status: 'todo'
      });
      
      setNewSubtaskTitle('');
      setIsAddingSubtask(false);
    } catch (error) {
      console.error('Error creating subtask:', error);
    }
  };

  const handleStatusToggle = async (subtask) => {
    const newStatus = subtask.status === 'done' ? 'todo' : 'done';
    try {
      await onUpdateStatus(subtask.id, newStatus);
    } catch (error) {
      console.error('Error updating subtask status:', error);
    }
  };

  const handleDeleteSubtask = async (subtaskId) => {
    if (window.confirm('Are you sure you want to delete this subtask?')) {
      try {
        await onDeleteSubtask(subtaskId);
      } catch (error) {
        console.error('Error deleting subtask:', error);
      }
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'done':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'todo':
      default:
        return <Circle className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <div className="space-y-4">
      {/* Progress Bar */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-medium text-gray-800">Subtask Progress</h4>
          <span className="text-sm font-semibold text-orange-600">{progress}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-orange-500 to-amber-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <div className="mt-2 text-xs text-gray-500">
          {subtasks.filter(s => s.status === 'done').length} of {subtasks.length} completed
        </div>
      </div>

      {/* Add Subtask Form */}
      <div className="border-b pb-4">
        {!isAddingSubtask ? (
          <button
            onClick={() => setIsAddingSubtask(true)}
            className="flex items-center space-x-2 text-orange-600 hover:text-orange-700 font-medium"
          >
            <Plus className="w-4 h-4" />
            <span>Add Subtask</span>
          </button>
        ) : (
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={newSubtaskTitle}
              onChange={(e) => setNewSubtaskTitle(e.target.value)}
              placeholder="Enter subtask title..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
              autoFocus
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleAddSubtask();
                }
              }}
            />
            <button
              onClick={handleAddSubtask}
              disabled={!newSubtaskTitle.trim()}
              className="p-2 bg-orange-500 text-white rounded-md hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Check className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setIsAddingSubtask(false);
                setNewSubtaskTitle('');
              }}
              className="p-2 bg-gray-500 text-white rounded-md hover:bg-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md">
          <div className="text-red-700 text-sm">{error}</div>
        </div>
      )}

      {/* Subtasks List */}
      <div className="space-y-2">
        {loading && (
          <div className="text-center py-4 text-gray-500">Loading subtasks...</div>
        )}

        {!loading && subtasks.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No subtasks yet. Add one to get started!
          </div>
        )}

        {subtasks.map((subtask) => (
          <div
            key={subtask.id}
            className={`flex items-center space-x-3 p-3 rounded-lg border transition-all duration-200 ${
              subtask.status === 'done'
                ? 'bg-green-50 border-green-200'
                : 'bg-white border-gray-200 hover:border-orange-200'
            }`}
          >
            <button
              onClick={() => handleStatusToggle(subtask)}
              className="flex-shrink-0 hover:scale-110 transition-transform duration-200"
            >
              {getStatusIcon(subtask.status)}
            </button>

            <div className="flex-1">
              <h5
                className={`font-medium ${
                  subtask.status === 'done'
                    ? 'text-green-700 line-through'
                    : 'text-gray-800'
                }`}
              >
                {subtask.title}
              </h5>
              <div className="flex items-center space-x-2 mt-1">
                <div className="flex items-center space-x-1">
                  <Clock className="w-3 h-3 text-gray-400" />
                  <span className="text-xs text-gray-500">
                    {new Date(subtask.created_at || Date.now()).toLocaleDateString('id-ID')}
                  </span>
                </div>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    subtask.status === 'done'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {subtask.status === 'done' ? 'Completed' : 'To Do'}
                </span>
              </div>
            </div>

            <button
              onClick={() => handleDeleteSubtask(subtask.id)}
              className="flex-shrink-0 p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors duration-200"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SubtaskList;