// src/pages/WeeklyPerformancePage.js

import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, BarChart3 } from 'lucide-react';
import Navbar from '../components/Navbar';
import WeeklyPerformanceDashboard from '../components/WeeklyPerformanceDashboard';
import { useMenu } from '../hooks/useMenu';

export default function WeeklyPerformancePage() {
  const navigate = useNavigate();
  const { menuId } = useParams();
  const { getMenuById } = useMenu();
  
  const currentMenu = menuId ? getMenuById(parseInt(menuId)) : null;

  const handleBackToMenus = () => {
    navigate('/menus');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50 to-amber-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-8">
        {/* Header with back button and menu info */}
        <div className="mb-6">
          <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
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
                      <span className="text-orange-500 ml-0 sm:ml-2 block sm:inline">Performance</span>
                    </h1>
                    <p className="text-sm sm:text-base text-slate-600 line-clamp-2">{currentMenu.description}</p>
                  </div>
                ) : (
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
                      Weekly <span className="text-orange-500">Performance</span>
                    </h1>
                    <p className="text-sm sm:text-base text-slate-600">Track and analyze weekly performance metrics</p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-2 text-sm text-slate-500">
              <BarChart3 className="w-4 h-4" />
              <span>Analytics Dashboard</span>
            </div>
          </div>
        </div>

        {/* Main Dashboard Component */}
        <WeeklyPerformanceDashboard menuId={menuId ? parseInt(menuId) : 1} />
      </main>
    </div>
  );
}