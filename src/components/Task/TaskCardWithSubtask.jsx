// components/Task/TaskCardWithSubtasks.js
import React from 'react';
import { 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Circle, 
  Play,
  CheckSquare,
  User,
  MoreHorizontal,
  AlertTriangle
} from 'lucide-react';

const TaskCardWithSubtasks = ({ 
  task, 
  onEdit, 
  onDelete, 
  onUpdateStatus,
  subtaskCounts = null 
}) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'todo':
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="w-4 h-4" />;
      case 'in_progress':
        return <Play className="w-4 h-4" />;
      case 'todo':
      default:
        return <Circle className="w-4 h-4" />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-orange-100 text-orange-800';
      case 'low':
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const isOverdue = (deadline) => {
    return new Date(deadline) < new Date() && task.status !== 'completed';
  };

  const handleStatusClick = (e) => {
    e.stopPropagation();
    const statusOrder = ['todo', 'in_progress', 'completed'];
    const currentIndex = statusOrder.indexOf(task.status);
    const nextStatus = statusOrder[(currentIndex + 1) % statusOrder.length];
    onUpdateStatus(task.id, { status: nextStatus });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200 cursor-pointer group">
      <div className="p-4 sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-orange-600 transition-colors duration-200">
              {task.title}
            </h3>
            
            {/* Status and Priority */}
            <div className="flex items-center space-x-2 mb-3">
              <button
                onClick={handleStatusClick}
                className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium border transition-colors duration-200 ${getStatusColor(task.status)} hover:opacity-80`}
              >
                {getStatusIcon(task.status)}
                <span className="capitalize">{task.status.replace('_', ' ')}</span>
              </button>
              
              {task.priority && (
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                  {task.priority}
                </span>
              )}
            </div>
          </div>

          {/* Actions Menu */}
          <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(task);
              }}
              className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors duration-200"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Description */}
        {task.description && (
          <p className="text-gray-600 text-sm mb-4 line-clamp-2">
            {task.description}
          </p>
        )}

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-gray-600">Progress</span>
            <span className="text-xs font-medium text-gray-600">{task.progress || 0}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-orange-500 to-amber-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${task.progress || 0}%` }}
            ></div>
          </div>
        </div>

        {/* Subtask Count (if available) */}
        {subtaskCounts && (
          <div className="flex items-center space-x-4 mb-4 text-sm">
            <div className="flex items-center space-x-1 text-gray-600">
              <CheckSquare className="w-4 h-4" />
              <span>{subtaskCounts.completed}/{subtaskCounts.total} subtasks</span>
            </div>
            {subtaskCounts.total > 0 && (
              <div className="text-xs text-gray-500">
                {Math.round((subtaskCounts.completed / subtaskCounts.total) * 100)}% complete
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <span className={`${isOverdue(task.deadline) ? 'text-red-600 font-medium' : 'text-gray-600'}`}>
              {formatDate(task.deadline)}
              {isOverdue(task.deadline) && (
                <AlertTriangle className="w-3 h-3 inline ml-1 text-red-600" />
              )}
            </span>
          </div>

          {task.assignedTo && (
            <div className="flex items-center space-x-1 text-gray-500">
              <User className="w-4 h-4" />
              <span className="text-xs">{task.assignedTo.name || task.assignedTo.username}</span>
            </div>
          )}
        </div>

        {/* Menu */}
        {task.menu && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <span className="inline-block px-2 py-1 bg-orange-50 text-orange-700 text-xs rounded-full">
              {task.menu.title}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskCardWithSubtasks;