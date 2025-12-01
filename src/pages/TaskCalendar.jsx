// src/components/TaskCalendar.jsx

import React, { useState, useRef } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { useTask } from '../hooks/useTask';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

const TaskCalendar = () => {
  const navigate = useNavigate();
  const { 
    calendarEvents, 
    loading, 
    error, 
    refreshTasks, 
    clearError,
    getTasksStats 
  } = useTask();
  
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const calendarRef = useRef(null);

  // Handle back navigation
  const handleBack = () => {
    navigate(-1); // Goes back to previous page
  };

  // Handle event click
  const handleEventClick = (clickInfo) => {
    const event = clickInfo.event;
    setSelectedEvent({
      id: event.id,
      title: event.title,
      start: event.start,
      ...event.extendedProps
    });
    setShowModal(true);
  };

  // Handle date click (optional - untuk create task baru)
  const handleDateClick = (dateClickInfo) => {
    console.log('Date clicked:', dateClickInfo.dateStr);
    // Implementasi untuk create task baru di tanggal yang diklik
  };

  // Close modal
  const closeModal = () => {
    setShowModal(false);
    setSelectedEvent(null);
  };

  // Format date untuk display
  const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get status badge class with orange theme
  const getStatusBadge = (status) => {
    const badges = {
      'completed': 'bg-green-100 text-green-800 border-green-300',
      'in_progress': 'bg-orange-100 text-orange-800 border-orange-300',
      'todo': 'bg-gray-100 text-gray-800 border-gray-300',
      'overdue': 'bg-red-100 text-red-800 border-red-300'
    };
    return badges[status] || 'bg-orange-100 text-orange-800 border-orange-300';
  };

  // Get priority badge class
  const getPriorityBadge = (priority) => {
    const badges = {
      'high': 'bg-red-100 text-red-800 border-red-300',
      'medium': 'bg-orange-100 text-orange-800 border-orange-300',
      'low': 'bg-blue-100 text-blue-800 border-blue-300'
    };
    return badges[priority] || 'bg-gray-100 text-gray-800 border-gray-300';
  };

  // Get stats
  const stats = getTasksStats();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          <span className="ml-4 text-orange-700 font-medium">Loading calendar...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100">
        <Navbar />
        <div className="p-6">
          <div className="max-w-4xl mx-auto">
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 shadow-lg">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-6 w-6 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3 flex-1">
                  <h3 className="text-lg font-semibold text-red-800">Error loading calendar</h3>
                  <p className="text-red-700 mt-1">{error}</p>
                </div>
                <div className="ml-4">
                  <button
                    onClick={() => {
                      clearError();
                      refreshTasks();
                    }}
                    className="bg-red-100 hover:bg-red-200 text-red-800 px-4 py-2 rounded-lg font-medium transition-all duration-200 hover:shadow-md"
                  >
                    Retry
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-orange-100 to-amber-50">
      <Navbar />
      <div className="max-w-7xl mx-auto p-6">
        {/* Header with Back Button */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-6">
              <button
                onClick={handleBack}
                className="flex items-center space-x-3 bg-white hover:bg-orange-50 text-orange-700 px-6 py-3 rounded-xl border-2 border-orange-200 font-medium transition-all duration-200 hover:shadow-lg hover:border-orange-300 group"
              >
                <svg className="w-5 h-5 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                <span>Back</span>
              </button>
              <div className="ml-4">
                <h1 className="text-3xl font-bold text-gray-900">Task Calendar</h1>
                <p className="text-orange-600 font-medium">Manage your tasks with visual calendar</p>
              </div>
            </div>
            <button
              onClick={refreshTasks}
              className="flex items-center space-x-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200 hover:shadow-lg transform hover:-translate-y-0.5"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span>Refresh</span>
            </button>
          </div>

          {/* Enhanced Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl text-center shadow-lg border border-white/50 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="text-3xl font-bold text-gray-900 mb-1">{stats.total}</div>
              <div className="text-sm font-medium text-gray-600">Total Tasks</div>
              <div className="w-full bg-gray-200 rounded-full h-1 mt-3">
                <div className="bg-gradient-to-r from-gray-400 to-gray-500 h-1 rounded-full" style={{width: '100%'}}></div>
              </div>
            </div>
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl text-center shadow-lg border border-white/50 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="text-3xl font-bold text-green-600 mb-1">{stats.completed}</div>
              <div className="text-sm font-medium text-gray-600">Completed</div>
              <div className="w-full bg-gray-200 rounded-full h-1 mt-3">
                <div className="bg-gradient-to-r from-green-400 to-green-500 h-1 rounded-full" style={{width: `${stats.total > 0 ? (stats.completed / stats.total) * 100 : 0}%`}}></div>
              </div>
            </div>
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl text-center shadow-lg border border-white/50 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="text-3xl font-bold text-orange-600 mb-1">{stats.inProgress}</div>
              <div className="text-sm font-medium text-gray-600">In Progress</div>
              <div className="w-full bg-gray-200 rounded-full h-1 mt-3">
                <div className="bg-gradient-to-r from-orange-400 to-orange-500 h-1 rounded-full" style={{width: `${stats.total > 0 ? (stats.inProgress / stats.total) * 100 : 0}%`}}></div>
              </div>
            </div>
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl text-center shadow-lg border border-white/50 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="text-3xl font-bold text-blue-600 mb-1">{stats.todo}</div>
              <div className="text-sm font-medium text-gray-600">To Do</div>
              <div className="w-full bg-gray-200 rounded-full h-1 mt-3">
                <div className="bg-gradient-to-r from-blue-400 to-blue-500 h-1 rounded-full" style={{width: `${stats.total > 0 ? (stats.todo / stats.total) * 100 : 0}%`}}></div>
              </div>
            </div>
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl text-center shadow-lg border border-white/50 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="text-3xl font-bold text-red-600 mb-1">{stats.overdue}</div>
              <div className="text-sm font-medium text-gray-600">Overdue</div>
              <div className="w-full bg-gray-200 rounded-full h-1 mt-3">
                <div className="bg-gradient-to-r from-red-400 to-red-500 h-1 rounded-full" style={{width: `${stats.total > 0 ? (stats.overdue / stats.total) * 100 : 0}%`}}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Calendar */}
        <div className="bg-white/90 backdrop-blur-sm border border-white/50 rounded-2xl shadow-xl">
          <div className="p-6">
            <FullCalendar
              ref={calendarRef}
              plugins={[dayGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,dayGridWeek'
              }}
              events={calendarEvents}
              eventClick={handleEventClick}
              dateClick={handleDateClick}
              height="auto"
              dayMaxEvents={3}
              moreLinkClick="popover"
              eventDisplay="block"
              displayEventTime={false}
              locale="id"
              buttonText={{
                today: 'Hari Ini',
                month: 'Bulan',
                week: 'Minggu'
              }}
              eventClassNames="calendar-event"
            />
          </div>
        </div>

        {/* Enhanced Task Detail Modal */}
        {showModal && selectedEvent && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-white/50">
              <div className="p-8">
                {/* Modal Header */}
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                      {selectedEvent.title}
                    </h3>
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full border ${getStatusBadge(selectedEvent.status)}`}>
                        {selectedEvent.status?.replace('_', ' ').toUpperCase()}
                      </span>
                      {selectedEvent.priority && (
                        <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full border ${getPriorityBadge(selectedEvent.priority)}`}>
                          {selectedEvent.priority.toUpperCase()} PRIORITY
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={closeModal}
                    className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-all duration-200"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Task Details */}
                <div className="space-y-6">
                  <div className="bg-gradient-to-r from-orange-50 to-amber-50 p-4 rounded-xl border border-orange-200">
                    <label className="block text-sm font-semibold text-orange-800 mb-2">Progress</label>
                    <div className="flex items-center">
                      <div className="flex-1 bg-orange-200 rounded-full h-3 mr-3">
                        <div 
                          className="bg-gradient-to-r from-orange-400 to-orange-500 h-3 rounded-full transition-all duration-500" 
                          style={{ width: `${selectedEvent.progress || 0}%` }}
                        ></div>
                      </div>
                      <span className="text-lg font-bold text-orange-800">{selectedEvent.progress || 0}%</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-4 rounded-xl">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Deadline</label>
                      <p className="text-gray-900 font-medium">{formatDate(selectedEvent.start)}</p>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-xl">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Assigned to</label>
                      <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                          <span className="text-white font-semibold text-sm">
                            {selectedEvent.user?.username?.charAt(0).toUpperCase() || 'U'}
                          </span>
                        </div>
                        <span className="text-gray-900 font-medium">{selectedEvent.user?.username || 'Unassigned'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
                    <label className="block text-sm font-semibold text-blue-800 mb-2">Project</label>
                    <p className="text-blue-900 font-medium">{selectedEvent.menu?.title || 'No project assigned'}</p>
                  </div>

                  {selectedEvent.description && (
                    <div className="bg-gray-50 p-4 rounded-xl">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                      <div className="text-gray-900 max-h-32 overflow-y-auto">
                        {selectedEvent.description.length > 200 
                          ? `${selectedEvent.description.substring(0, 200)}...` 
                          : selectedEvent.description
                        }
                      </div>
                    </div>
                  )}
                </div>

                {/* Modal Footer */}
                <div className="mt-8 flex justify-end space-x-4">
                  <button
                    onClick={closeModal}
                    className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-8 py-3 rounded-xl font-medium transition-all duration-200 hover:shadow-md"
                  >
                    Close
                  </button>
                  
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Custom CSS for calendar styling */}
      <style>{`
        .calendar-event {
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%) !important;
          border: none !important;
          color: white !important;
          font-weight: 600 !important;
          border-radius: 8px !important;
          padding: 4px 8px !important;
          margin: 2px !important;
          box-shadow: 0 2px 4px rgba(249, 115, 22, 0.3) !important;
        }
        
        .fc-toolbar-title {
          color: #9a3412 !important;
          font-weight: 700 !important;
        }
        
        .fc-button-primary {
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%) !important;
          border: none !important;
          font-weight: 600 !important;
          border-radius: 8px !important;
          box-shadow: 0 2px 4px rgba(249, 115, 22, 0.3) !important;
          margin: 0 4px !important;
        }
        
        .fc-button-primary:hover {
          background: linear-gradient(135deg, #ea580c 0%, #dc2626 100%) !important;
          transform: translateY(-1px) !important;
        }
        
        .fc-toolbar-chunk {
          display: flex !important;
          gap: 8px !important;
        }
        
        .fc-button-group {
          display: flex !important;
          gap: 6px !important;
        }
        
        .fc-button-group .fc-button {
          margin: 0 !important;
        }
        
        .fc-prev-button,
        .fc-next-button,
        .fc-today-button {
          margin-right: 6px !important;
        }
        
        .fc-daygrid-day:hover {
          background-color: rgba(249, 115, 22, 0.05) !important;
        }
      `}</style>
    </div>
  );
};

export default TaskCalendar;