import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  Plus, 
  ArrowLeft, 
  Search, 
  Filter, 
  SortAsc, 
  SortDesc, 
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Users,
  Star,
  Settings,
  X,
  ChevronDown
} from 'lucide-react';
import { useTask } from '../hooks/useTask';
import { useMenu } from '../hooks/useMenu';
import { subtaskService } from '../services/subtaskService';

import Navbar from '../components/Navbar';
import TaskList from '../components/Task/TaskList';
import TaskForm from '../components/Task/TaskForm';
import DeleteConfirmModal from '../components/Task/DeleteConfirmModal';

export default function TaskManagement() {
  const navigate = useNavigate();
  const { menuId } = useParams();

  const { tasks, loading, error, createTask, updateTask, deleteTask, clearError } = useTask();
  const { menus, getMenuById } = useMenu();

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ show: false, task: null });
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [viewMode, setViewMode] = useState('list');
  const [showFilters, setShowFilters] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  
  // Add state for subtask data
  const [subtaskData, setSubtaskData] = useState({});
  const [subtaskLoading, setSubtaskLoading] = useState(false);

  const currentMenu = menuId ? getMenuById(parseInt(menuId)) : null;

  // Load subtasks for all tasks
  const loadSubtasksForTasks = async (taskList) => {
    if (!taskList.length) return;
    
    setSubtaskLoading(true);
    try {
      const subtaskPromises = taskList.map(async (task) => {
        try {
          const subtasks = await subtaskService.getSubtasksByTaskId(task.id);
          return { taskId: task.id, subtasks };
        } catch (error) {
          console.error(`Error loading subtasks for task ${task.id}:`, error);
          return { taskId: task.id, subtasks: [] };
        }
      });

      const results = await Promise.all(subtaskPromises);
      const subtaskMap = {};
      results.forEach(({ taskId, subtasks }) => {
        subtaskMap[taskId] = subtasks;
      });
      
      setSubtaskData(subtaskMap);
    } catch (error) {
      console.error('Error loading subtasks:', error);
    } finally {
      setSubtaskLoading(false);
    }
  };

  // Load subtasks when tasks change
  useEffect(() => {
    if (tasks.length > 0) {
      loadSubtasksForTasks(tasks);
    }
  }, [tasks]);

  // Calculate progress based on subtasks
  const getTaskProgressFromSubtasks = (taskId) => {
    const taskSubtasks = subtaskData[taskId];
    if (!taskSubtasks || taskSubtasks.length === 0) return 0;
    
    const completed = taskSubtasks.filter(s => s.status === 'done').length;
    return Math.round((completed / taskSubtasks.length) * 100);
  };

  // Enhanced filtering and sorting with subtask-based progress
  const filteredTasks = tasks
    .filter(task => !menuId || task.menu?.id === parseInt(menuId))
    .filter(task =>
      task.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.description?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter(task => statusFilter === 'all' || task.status === statusFilter)
    .filter(task => priorityFilter === 'all' || task.priority === priorityFilter)
    .map(task => ({
      ...task,
      calculatedProgress: getTaskProgressFromSubtasks(task.id) || task.progress || 0
    }))
    .sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];
      
      // Use calculated progress for sorting if sorting by progress
      if (sortBy === 'progress') {
        aValue = a.calculatedProgress;
        bValue = b.calculatedProgress;
      }
      
      if (sortBy === 'deadline') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  // Task statistics with subtask-based progress
  const taskStats = {
    total: filteredTasks.length,
    todo: filteredTasks.filter(t => t.status === 'todo').length,
    inProgress: filteredTasks.filter(t => t.status === 'in_progress').length,
    completed: filteredTasks.filter(t => t.status === 'completed').length,
    overdue: filteredTasks.filter(t => new Date(t.deadline) < new Date() && t.status !== 'completed').length,
    withSubtasks: filteredTasks.filter(t => subtaskData[t.id] && subtaskData[t.id].length > 0).length
  };

  const handleCreate = () => {
    setEditingTask(null);
    setShowForm(true);
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleDelete = (task) => {
    setDeleteModal({ show: true, task });
  };

  const handleFormSubmit = async (formData) => {
    try {
      const taskData = {
        ...formData,
        menuId: menuId ? parseInt(menuId) : formData.menuId,
      };

      if (editingTask) {
        await updateTask(editingTask.id, taskData);
      } else {
        await createTask(taskData);
      }
      setShowForm(false);
      setEditingTask(null);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      await deleteTask(deleteModal.task.id);
      setDeleteModal({ show: false, task: null });
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingTask(null);
  };

  const handleBackToMenus = () => {
    navigate('/menus');
  };

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const clearAllFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setSortBy('created_at');
    setSortOrder('desc');
    setShowMobileFilters(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50 to-amber-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-8">
        {/* Mobile-Optimized Header */}
        <div className="mb-4 sm:mb-8">
          <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 mb-4 sm:mb-6">
            {/* Back Button & Title */}
            <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-4">
              <button
                onClick={handleBackToMenus}
                className="group flex items-center space-x-2 text-slate-600 hover:text-orange-600 transition-all duration-200 bg-white px-3 py-2 sm:px-4 rounded-lg shadow-sm hover:shadow-md border border-slate-200 hover:border-orange-200 w-fit"
              >
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 group-hover:-translate-x-1 transition-transform duration-200" />
                <span className="text-sm sm:text-base">Back to Menus</span>
              </button>
              
              <div className="sm:border-l sm:border-slate-300 sm:pl-4">
                {currentMenu ? (
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-1">
                      <span className="block sm:inline">{currentMenu.title}</span>
                      <span className="text-orange-500 ml-0 sm:ml-2 block sm:inline">Tasks</span>
                    </h1>
                    <p className="text-sm sm:text-base text-slate-600 line-clamp-2">{currentMenu.description}</p>
                  </div>
                ) : (
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
                      All <span className="text-orange-500">Tasks</span>
                    </h1>
                    <p className="text-sm sm:text-base text-slate-600">Manage all your tasks across different menus</p>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile Action Buttons */}
            <div className="flex items-center justify-end">
              {!showForm && (
                <button
                  onClick={handleCreate}
                  className="flex items-center space-x-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-3 py-2 sm:px-6 sm:py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span className="hidden xs:inline sm:inline">Add Task</span>
                </button>
              )}
            </div>
          </div>

          {/* Enhanced Task Statistics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-4 mb-4 sm:mb-6">
            <div className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 border border-slate-200 hover:shadow-md transition-shadow duration-200">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div className="mb-2 sm:mb-0">
                  <p className="text-xs sm:text-sm font-medium text-slate-600">Total</p>
                  <p className="text-lg sm:text-2xl font-bold text-slate-800">{taskStats.total}</p>
                </div>
                <div className="p-1.5 sm:p-2 bg-slate-100 rounded-md sm:rounded-lg self-end sm:self-auto">
                  <Star className="w-3 h-3 sm:w-5 sm:h-5 text-slate-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 border border-blue-200 hover:shadow-md transition-shadow duration-200">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div className="mb-2 sm:mb-0">
                  <p className="text-xs sm:text-sm font-medium text-blue-600">To Do</p>
                  <p className="text-lg sm:text-2xl font-bold text-blue-700">{taskStats.todo}</p>
                </div>
                <div className="p-1.5 sm:p-2 bg-blue-100 rounded-md sm:rounded-lg self-end sm:self-auto">
                  <Clock className="w-3 h-3 sm:w-5 sm:h-5 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 border border-yellow-200 hover:shadow-md transition-shadow duration-200 col-span-2 sm:col-span-1">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div className="mb-2 sm:mb-0">
                  <p className="text-xs sm:text-sm font-medium text-yellow-600">In Progress</p>
                  <p className="text-lg sm:text-2xl font-bold text-yellow-700">{taskStats.inProgress}</p>
                </div>
                <div className="p-1.5 sm:p-2 bg-yellow-100 rounded-md sm:rounded-lg self-end sm:self-auto">
                  <Users className="w-3 h-3 sm:w-5 sm:h-5 text-yellow-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 border border-green-200 hover:shadow-md transition-shadow duration-200">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div className="mb-2 sm:mb-0">
                  <p className="text-xs sm:text-sm font-medium text-green-600">Done</p>
                  <p className="text-lg sm:text-2xl font-bold text-green-700">{taskStats.completed}</p>
                </div>
                <div className="p-1.5 sm:p-2 bg-green-100 rounded-md sm:rounded-lg self-end sm:self-auto">
                  <CheckCircle2 className="w-3 h-3 sm:w-5 sm:h-5 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 border border-red-200 hover:shadow-md transition-shadow duration-200">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div className="mb-2 sm:mb-0">
                  <p className="text-xs sm:text-sm font-medium text-red-600">Overdue</p>
                  <p className="text-lg sm:text-2xl font-bold text-red-700">{taskStats.overdue}</p>
                </div>
                <div className="p-1.5 sm:p-2 bg-red-100 rounded-md sm:rounded-lg self-end sm:self-auto">
                  <AlertTriangle className="w-3 h-3 sm:w-5 sm:h-5 text-red-600" />
                </div>
              </div>
            </div>

            {/* New stat for tasks with subtasks */}
            <div className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 border border-purple-200 hover:shadow-md transition-shadow duration-200">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div className="mb-2 sm:mb-0">
                  <p className="text-xs sm:text-sm font-medium text-purple-600">With Subtasks</p>
                  <p className="text-lg sm:text-2xl font-bold text-purple-700">{taskStats.withSubtasks}</p>
                </div>
                <div className="p-1.5 sm:p-2 bg-purple-100 rounded-md sm:rounded-lg self-end sm:self-auto">
                  <Settings className="w-3 h-3 sm:w-5 sm:h-5 text-purple-600" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile-Optimized Search & Filter */}
        <div className="bg-white rounded-lg sm:rounded-xl shadow-sm border border-slate-200 mb-4 sm:mb-6">
          <div className="p-4 sm:p-6">
            {/* Mobile Search & Filter Toggle */}
            <div className="flex flex-col space-y-3 sm:hidden">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search tasks..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 text-sm"
                />
              </div>
              
              <div className="flex items-center justify-between">
                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  className="px-3 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white text-sm flex-1 mr-2"
                >
                  <option value="all">All Status</option>
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>

                <button
                  onClick={() => setShowMobileFilters(!showMobileFilters)}
                  className={`p-2.5 rounded-lg border transition-all duration-200 ${
                    showMobileFilters 
                      ? 'bg-orange-500 text-white border-orange-500' 
                      : 'bg-white text-slate-600 border-slate-300'
                  }`}
                >
                  <Settings className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Desktop Search & Filter */}
            <div className="hidden sm:flex flex-col lg:flex-row lg:items-center space-y-4 lg:space-y-0 lg:space-x-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search tasks by title, description, or assignee..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                />
              </div>

              <div className="flex items-center space-x-2 lg:space-x-4">
                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  className="px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white min-w-32"
                >
                  <option value="all">All Status</option>
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>

                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`p-3 rounded-lg border transition-all duration-200 ${
                    showFilters 
                      ? 'bg-orange-500 text-white border-orange-500' 
                      : 'bg-white text-slate-600 border-slate-300 hover:border-orange-500 hover:text-orange-600'
                  }`}
                >
                  <Settings className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Mobile Advanced Filters */}
            {showMobileFilters && (
              <div className="mt-4 pt-4 border-t border-slate-200 sm:hidden">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-slate-700">Sort by:</label>
                    <select
                      value={sortBy}
                      onChange={e => setSortBy(e.target.value)}
                      className="px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm flex-1 ml-3"
                    >
                      <option value="created_at">Created Date</option>
                      <option value="deadline">Deadline</option>
                      <option value="title">Title</option>
                      <option value="priority">Priority</option>
                      <option value="status">Status</option>
                      <option value="progress">Progress</option>
                    </select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => toggleSort(sortBy)}
                      className="flex items-center justify-center space-x-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors duration-200 text-sm flex-1"
                    >
                      {sortOrder === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />}
                      <span>{sortOrder === 'asc' ? 'Ascending' : 'Descending'}</span>
                    </button>

                    <button
                      onClick={clearAllFilters}
                      className="px-4 py-2 text-orange-600 hover:bg-orange-50 rounded-md transition-colors duration-200 text-sm font-medium"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Desktop Advanced Filters */}
            {showFilters && (
              <div className="hidden sm:block mt-4 pt-4 border-t border-slate-200">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center space-x-2">
                    <label className="text-sm font-medium text-slate-700">Sort by:</label>
                    <select
                      value={sortBy}
                      onChange={e => setSortBy(e.target.value)}
                      className="px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                    >
                      <option value="created_at">Created Date</option>
                      <option value="deadline">Deadline</option>
                      <option value="title">Title</option>
                      <option value="priority">Priority</option>
                      <option value="status">Status</option>
                      <option value="progress">Progress</option>
                    </select>
                  </div>

                  <button
                    onClick={() => toggleSort(sortBy)}
                    className="flex items-center space-x-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors duration-200 text-sm"
                  >
                    {sortOrder === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />}
                    <span>{sortOrder === 'asc' ? 'Ascending' : 'Descending'}</span>
                  </button>

                  <button
                    onClick={clearAllFilters}
                    className="px-4 py-2 text-orange-600 hover:bg-orange-50 rounded-md transition-colors duration-200 text-sm font-medium"
                  >
                    Clear All Filters
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Loading indicator for subtasks */}
        {subtaskLoading && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 animate-fade-in">
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
              <p className="text-blue-700 text-sm">Loading subtask data...</p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg sm:rounded-xl p-3 sm:p-4 mb-4 sm:mb-6 animate-fade-in">
            <div className="flex items-start sm:items-center justify-between">
              <div className="flex items-start space-x-2 flex-1">
                <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-red-600 mt-0.5 sm:mt-0 flex-shrink-0" />
                <p className="text-red-700 font-medium text-sm sm:text-base">{error}</p>
              </div>
              <button 
                onClick={clearError} 
                className="text-red-500 hover:text-red-700 text-sm font-medium px-2 py-1 hover:bg-red-100 rounded-md transition-colors duration-200 ml-2 flex-shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Form or Task List */}
        <div className="animate-fade-in">
          {showForm ? (
            <div className="bg-white rounded-lg sm:rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6">
              <TaskForm
                task={editingTask}
                menus={menus}
                selectedMenuId={menuId}
                onSubmit={handleFormSubmit}
                onCancel={handleFormCancel}
                loading={loading}
              />
            </div>
          ) : (
            <TaskList
              tasks={filteredTasks}
              loading={loading}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onUpdateStatus={updateTask}
              searchTerm={searchTerm}
              viewMode={viewMode}
              subtaskData={subtaskData} // Pass subtask data to TaskList
            />
          )}
        </div>
      </main>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={deleteModal.show}
        task={deleteModal.task}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteModal({ show: false, task: null })}
        loading={loading}
      />
    </div>
  );
}