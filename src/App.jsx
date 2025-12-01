// src/App.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Import pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import MenuManagement from './pages/MenuManagement';
import TaskManagement from './pages/TaskManagement';
import TaskDetail from './pages/TaskDetail';
import TaskCalendar from './pages/TaskCalendar';
import WeeklyPerformancePage from './pages/WeeklyPerformancePage';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import NotesApp from './pages/NotesApp';

// Import context providers
import { AuthProvider } from './context/AuthContext';
import { MenuProvider } from './context/MenuContext';
import { TaskProvider } from './context/TaskContext';

// Import components
import ProtectedRoute from './components/ProtectedRoute';

// Import styles
import './index.css';

function App() {
  return (
    <AuthProvider>
      <MenuProvider>
        <TaskProvider>
          <div className="App min-h-screen bg-slate-50">
            <Routes>
                {/* Public routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                
                {/* Protected routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                
                {/* Menu Management Routes */}
                <Route
                  path="/menus"
                  element={
                    <ProtectedRoute>
                      <MenuManagement />
                    </ProtectedRoute>
                  }
                />
                
                {/* Task Management Routes */}
                <Route
                  path="/tasks"
                  element={
                    <ProtectedRoute>
                      <TaskManagement />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/menus/:menuId/tasks"
                  element={
                    <ProtectedRoute>
                      <TaskManagement />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/tasks/:taskId"
                  element={
                    <ProtectedRoute>
                      <TaskDetail />
                    </ProtectedRoute>
                  }
                />
                
                {/* Calendar Route */}
                <Route
                  path="/calendar"
                  element={
                    <ProtectedRoute>
                      <TaskCalendar />
                    </ProtectedRoute>
                  }
                />
                
                {/* Weekly Performance Routes */}
                <Route
                  path="/performance"
                  element={
                    <ProtectedRoute>
                      <WeeklyPerformancePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/menus/:menuId/performance"
                  element={
                    <ProtectedRoute>
                      <WeeklyPerformancePage />
                    </ProtectedRoute>
                  }
                />
                
                {/* Settings and Profile */}
                <Route
                  path="/settings"
                  element={
                    <ProtectedRoute>
                      <Settings />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />
                
                {/* Additional dashboard routes */}
                <Route
                  path="/product"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/teams"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/timeline"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/planner"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/notes"
                  element={
                    <ProtectedRoute>
                      <NotesApp />
                    </ProtectedRoute>
                  }
                />
                
                {/* Redirect root to dashboard */}
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                
                {/* Catch all route - redirect to login */}
                <Route path="*" element={<Navigate to="/login" replace />} />
              </Routes>
            </div>
        </TaskProvider>
      </MenuProvider>
    </AuthProvider>
  );
}

export default App;