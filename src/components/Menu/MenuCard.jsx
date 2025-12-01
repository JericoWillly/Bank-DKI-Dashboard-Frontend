// src/components/Menu/MenuCard.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  MoreVertical, 
  Edit, 
  Trash2, 
  CheckSquare, 
  BarChart3, 
  Calendar,
  Clock,
  TrendingUp,
  Users,
  ChevronRight
} from 'lucide-react';

function MenuCard({ 
  menu, 
  onEdit, 
  onDelete, 
  onViewTasks, 
  onViewPerformance,
  onMenuClick 
}) {
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);

  // Handle menu click
  const handleMenuClick = () => {
    if (onMenuClick) {
      onMenuClick(menu);
    } else {
      navigate(`/menus/${menu.id}/tasks`);
    }
  };

  // Handle tasks click
  const handleTasksClick = (e) => {
    e.stopPropagation();
    if (onViewTasks) {
      onViewTasks(menu);
    } else {
      navigate(`/menus/${menu.id}/tasks`);
    }
  };

  // Handle performance click
  const handlePerformanceClick = (e) => {
    e.stopPropagation();
    if (onViewPerformance) {
      onViewPerformance(menu);
    } else {
      navigate(`/menus/${menu.id}/performance`);
    }
  };

  // Handle dropdown toggle
  const handleDropdownToggle = (e) => {
    e.stopPropagation();
    setShowDropdown(!showDropdown);
  };

  // Handle edit
  const handleEdit = (e) => {
    e.stopPropagation();
    setShowDropdown(false);
    if (onEdit) {
      onEdit(menu);
    }
  };

  // Handle delete
  const handleDelete = (e) => {
    e.stopPropagation();
    setShowDropdown(false);
    if (onDelete) {
      onDelete(menu);
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setShowDropdown(false);
    if (showDropdown) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [showDropdown]);

  // Format date helper
  const formatDate = (dateString) => {
    if (!dateString) return 'Today';
    try {
      return new Date(dateString).toLocaleDateString('id-ID', { 
        day: 'numeric', 
        month: 'short',
        year: 'numeric'
      });
    } catch (error) {
      return 'Invalid date';
    }
  };

  return (
    <div 
      onClick={handleMenuClick}
      className="group bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-lg hover:border-orange-200 transition-all duration-200 overflow-hidden cursor-pointer"
    >
      {/* Header */}
      <div className="p-6 pb-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-slate-800 mb-2 group-hover:text-orange-600 transition-colors duration-200">
              {menu.title || 'Untitled Menu'}
            </h3>
            <p className="text-slate-600 text-sm line-clamp-2 mb-3">
              {menu.description || 'No description available'}
            </p>
          </div>
          
          {/* Actions Dropdown */}
          <div className="relative">
            <button
              onClick={handleDropdownToggle}
              className="p-2 rounded-lg hover:bg-slate-100 transition-colors duration-200 opacity-0 group-hover:opacity-100"
              title="More options"
            >
              <MoreVertical className="w-4 h-4 text-slate-500" />
            </button>
            
            {showDropdown && (
              <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-10">
                <button
                  onClick={handleEdit}
                  className="w-full flex items-center space-x-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors duration-200"
                >
                  <Edit className="w-4 h-4" />
                  <span>Edit Menu</span>
                </button>
                <button
                  onClick={handleDelete}
                  className="w-full flex items-center space-x-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-200"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete Menu</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Menu Stats */}
        <div className="flex items-center space-x-4 text-xs text-slate-500 mb-4">
          <div className="flex items-center space-x-1">
            <Users className="w-3 h-3" />
            <span>ID: {menu.id}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Calendar className="w-3 h-3" />
            <span>Created: {formatDate(menu.created_at || menu.createdAt)}</span>
          </div>
          {(menu.updated_at || menu.updatedAt) && (
            <div className="flex items-center space-x-1">
              <Clock className="w-3 h-3" />
              <span>Updated: {formatDate(menu.updated_at || menu.updatedAt)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="px-6 pb-6">
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleTasksClick}
            className="flex items-center justify-center space-x-2 px-4 py-3 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-lg transition-all duration-200 hover:shadow-sm border border-slate-200 hover:border-slate-300"
          >
            <CheckSquare className="w-4 h-4" />
            <span className="text-sm font-medium">Tasks</span>
          </button>
          
          <button
            onClick={handlePerformanceClick}
            className="flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-orange-50 to-amber-50 hover:from-orange-100 hover:to-amber-100 text-orange-700 rounded-lg transition-all duration-200 hover:shadow-sm border border-orange-200 hover:border-orange-300"
          >
            <BarChart3 className="w-4 h-4" />
            <span className="text-sm font-medium">Performance</span>
          </button>
        </div>
      </div>

      {/* Quick Stats Footer */}
      <div className="bg-slate-50 px-6 py-3 border-t border-slate-100">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center space-x-1">
            <TrendingUp className="w-3 h-3" />
            <span>Analytics Available</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            <span>Active</span>
            <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default MenuCard;