import React from 'react';
import {
  Calendar,
  CheckCircle,
  Circle,
  Edit,
  Trash2,
  Play,
  AlertCircle,
  Eye,
  CheckSquare,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function TaskList({
  tasks,
  loading,
  onEdit,
  onDelete,
  onUpdateStatus,
  searchTerm,
  subtaskData = {} // New prop to receive subtask data
}) {
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="mx-auto w-12 h-12 text-slate-400 mb-4" />
        <h3 className="text-lg font-medium text-slate-900 mb-2">No tasks found</h3>
        <p className="text-slate-500">
          {searchTerm ? `No tasks match "${searchTerm}"` : 'Get started by creating your first task!'}
        </p>
      </div>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'todo':
        return 'bg-gray-100 text-gray-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'todo':
        return <Circle className="w-4 h-4" />;
      case 'in_progress':
        return <Play className="w-4 h-4" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4" />;
      default:
        return <Circle className="w-4 h-4" />;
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

  const isOverdue = (deadline) => {
    return new Date(deadline) < new Date();
  };

  // Calculate progress from subtasks or fallback to task progress
  const getTaskProgress = (task) => {
    const taskSubtasks = subtaskData[task.id];
    if (taskSubtasks && taskSubtasks.length > 0) {
      const completed = taskSubtasks.filter(s => s.status === 'done').length;
      return Math.round((completed / taskSubtasks.length) * 100);
    }
    return task.progress || 0;
  };

  // Get subtask count information
  const getSubtaskInfo = (task) => {
    const taskSubtasks = subtaskData[task.id];
    if (taskSubtasks && taskSubtasks.length > 0) {
      const completed = taskSubtasks.filter(s => s.status === 'done').length;
      return {
        total: taskSubtasks.length,
        completed,
        hasSubtasks: true
      };
    }
    return {
      total: 0,
      completed: 0,
      hasSubtasks: false
    };
  };

  const handleStatusChange = async (task, newStatus) => {
    // Remove manual progress setting - progress will be calculated from subtasks
    await onUpdateStatus(task.id, { status: newStatus });
  };

  const truncate = (text, length = 100) => {
    return text.length > length ? `${text.substring(0, length)}...` : text;
  };

  return (
    <div className="space-y-4">
      {tasks.map((task) => {
        const progress = getTaskProgress(task);
        const subtaskInfo = getSubtaskInfo(task);
        
        return (
          <div
            key={task.id}
            className="bg-white rounded-lg shadow-sm border border-orange-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <button
                    onClick={() =>
                      handleStatusChange(
                        task,
                        task.status === 'todo'
                          ? 'in_progress'
                          : task.status === 'in_progress'
                          ? 'completed'
                          : 'todo'
                      )
                    }
                    className="hover:scale-110 transition-transform"
                  >
                    {getStatusIcon(task.status)}
                  </button>
                  <h3 className="text-lg font-semibold text-slate-900">{task.title}</h3>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                      task.status
                    )}`}
                  >
                    {task.status.replace('_', ' ')}
                  </span>
                </div>

                <p className="text-slate-600 mb-3">
                  {truncate(task.description, 80)}
                </p>

                <div className="flex items-center space-x-4 text-sm text-slate-500 mb-3">
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span className={isOverdue(task.deadline) ? 'text-red-600 font-medium' : ''}>
                      {formatDate(task.deadline)}
                    </span>
                    {isOverdue(task.deadline) && <AlertCircle className="w-4 h-4 text-red-500" />}
                  </div>
                  
                  {/* Show subtask info if available */}
                  {subtaskInfo.hasSubtasks && (
                    <div className="flex items-center space-x-1 text-blue-600">
                      <CheckSquare className="w-4 h-4" />
                      <span>{subtaskInfo.completed}/{subtaskInfo.total} subtasks</span>
                    </div>
                  )}
                </div>

                {/* Progress section with source indication */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">
                      Progress: {progress}%
                      {subtaskInfo.hasSubtasks && (
                        <span className="text-xs text-blue-600 ml-2">(from subtasks)</span>
                      )}
                    </span>
                  </div>
                  
                  <div className="bg-gray-200 rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all duration-300 bg-gradient-to-r from-orange-400 to-orange-600"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2 ml-4">
                <button
                  onClick={() => navigate(`/tasks/${task.id}`)}
                  className="p-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Lihat Detail"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onEdit(task)}
                  className="p-2 text-slate-600 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDelete(task)}
                  className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}