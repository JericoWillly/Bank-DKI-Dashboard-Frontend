import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Upload, 
  Calendar,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  X,
  Archive,
  FileText
} from 'lucide-react';

// Import our refactored components
import WeeklyPerformanceForm from './WeeklyPerformanceForm';
import CSVUploader from './CSVUploader';
import DataTable from './DataTable';
import PerformanceChart from './PerformanceChart';
import DeleteConfirmationModal from './DeleteConfirmationModal';
import TrendAnalysis from './TrendAnalysis';
import { weeklyPerformanceService } from '../services/weeklyPerformanceApi';

export default function WeeklyPerformanceDashboard({ menuId = 1 }) {
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [currentYear] = useState(new Date().getFullYear());
  const [performances, setPerformances] = useState([]);
  const [rawPerformances, setRawPerformances] = useState([]);
  const [previousWeekData, setPreviousWeekData] = useState([]);
  const [nextWeekData, setNextWeekData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showUploader, setShowUploader] = useState(false);
  const [notification, setNotification] = useState(null);
  const [connectionError, setConnectionError] = useState(false);
  const [showRawData, setShowRawData] = useState(false);
  const [showDeleteWeekModal, setShowDeleteWeekModal] = useState(false);

  const getWeekStartDate = (date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const weekStart = new Date(d.setDate(diff));
    return weekStart.toISOString().split('T')[0];
  };

  const loadData = async () => {
    setLoading(true);
    setConnectionError(false);
    
    try {
      const currentWeekStartDate = getWeekStartDate(currentWeek);
      
      // Load consolidated data
      const currentData = await weeklyPerformanceService.getWeekPerformances(
        menuId, 
        currentWeekStartDate
      );
      const currentPerformances = Array.isArray(currentData) ? currentData : [];
      setPerformances(currentPerformances);

      // Load raw data
      const rawData = await weeklyPerformanceService.getRawWeekPerformances(
        menuId, 
        currentWeekStartDate
      );
      const rawPerformances = Array.isArray(rawData) ? rawData : [];
      setRawPerformances(rawPerformances);

      // Load previous week data
      const prevWeek = new Date(currentWeek);
      prevWeek.setDate(prevWeek.getDate() - 7);
      const prevWeekStartDate = getWeekStartDate(prevWeek);
      
      try {
        const prevData = await weeklyPerformanceService.getWeekPerformances(
          menuId, 
          prevWeekStartDate
        );
        const prevPerformances = Array.isArray(prevData) ? prevData : [];
        setPreviousWeekData(prevPerformances);
      } catch (error) {
        console.warn('Could not load previous week data:', error);
        setPreviousWeekData([]);
      }

      // Load next week data
      const nextWeek = new Date(currentWeek);
      nextWeek.setDate(nextWeek.getDate() + 7);
      const nextWeekStartDate = getWeekStartDate(nextWeek);
      
      try {
        const nextData = await weeklyPerformanceService.getWeekPerformances(
          menuId, 
          nextWeekStartDate
        );
        const nextPerformances = Array.isArray(nextData) ? nextData : [];
        setNextWeekData(nextPerformances);
      } catch (error) {
        console.warn('Could not load next week data:', error);
        setNextWeekData([]);
      }
      
    } catch (error) {
      console.error('Error loading data:', error);
      setConnectionError(true);
      showNotification(`Connection Error: ${error.message}`, 'error');
      
      setPerformances([]);
      setRawPerformances([]);
      setPreviousWeekData([]);
      setNextWeekData([]);
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const handleFormSubmit = async (formData) => {
    setLoading(true);
    try {
      await weeklyPerformanceService.createPerformance(formData);
      showNotification('Performance data added successfully!');
      setShowForm(false);
      await loadData();
    } catch (error) {
      console.error('Error saving performance:', error);
      showNotification(`Error: ${error.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleBulkCreate = async (bulkData) => {
    setLoading(true);
    try {
      await weeklyPerformanceService.createBulkPerformances(menuId, bulkData, true);
      showNotification(`Bulk data created successfully! ${bulkData.length} records processed.`);
      await loadData();
    } catch (error) {
      console.error('Error creating bulk data:', error);
      showNotification(`Error: ${error.message}`, 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handleUploadSuccess = (message) => {
    showNotification(message);
    setShowUploader(false);
    setTimeout(() => {
      loadData();
    }, 2000);
  };

  const handleUploadError = (error) => {
    showNotification(error, 'error');
  };

  const handleDeleteWeek = async () => {
    const weekStartDate = getWeekStartDate(currentWeek);
    
    try {
      setLoading(true);
      await weeklyPerformanceService.deleteWeekPerformances(menuId, weekStartDate);
      showNotification('All week data deleted successfully!');
      setShowDeleteWeekModal(false);
      await loadData();
    } catch (error) {
      console.error('Error deleting week data:', error);
      showNotification(`Error deleting week data: ${error.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const navigateWeek = (direction) => {
    const newWeek = new Date(currentWeek);
    newWeek.setDate(newWeek.getDate() + (direction * 7));
    setCurrentWeek(newWeek);
  };

  const handleFormCancel = () => {
    setShowForm(false);
  };

  useEffect(() => {
    loadData();
  }, [currentWeek, menuId]);

  const weekStartDate = getWeekStartDate(currentWeek);
  const currentWeekNum = weeklyPerformanceService.getWeekNumber(currentWeek);
  const hasData = performances.length > 0 || rawPerformances.length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50 to-amber-50">
      {/* Connection Error Banner */}
      {connectionError && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4">
          <div className="flex">
            <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
            <div>
              <p className="text-sm text-red-700">
                Cannot connect to backend server. Please check if the server is running on http://localhost:3000
              </p>
              <button 
                onClick={loadData}
                className="mt-2 text-sm text-red-600 hover:text-red-800 underline"
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
          notification.type === 'error' ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'
        } animate-fade-in max-w-md`}>
          <div className="flex items-start space-x-2">
            {notification.type === 'error' ? (
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            ) : (
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            )}
            <p className={`font-medium text-sm ${
              notification.type === 'error' ? 'text-red-800' : 'text-green-800'
            }`}>
              {notification.message}
            </p>
            <button
              onClick={() => setNotification(null)}
              className={`${
                notification.type === 'error' ? 'text-red-500 hover:text-red-700' : 'text-green-500 hover:text-green-700'
              } flex-shrink-0`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Dashboard */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            <div>
              <h1 className="text-3xl font-bold text-slate-800">
                Weekly <span className="text-orange-500">Performance</span>
              </h1>
              <p className="text-slate-600 mt-1">Track and analyze weekly performance metrics</p>
            </div>

            <div className="flex items-center space-x-3">
              {!showForm && !showUploader && (
                <>
                  <button
                    onClick={() => setShowUploader(true)}
                    className="flex items-center space-x-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Import Data</span>
                  </button>
                  
                  <button
                    onClick={() => setShowForm(true)}
                    className="flex items-center space-x-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-6 py-2 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Data</span>
                  </button>

                  {hasData && (
                    <button
                      onClick={() => setShowDeleteWeekModal(true)}
                      className="flex items-center space-x-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                    >
                      <Archive className="w-4 h-4" />
                      <span>Clear Week</span>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Week Navigation */}
          <div className="flex items-center justify-between bg-white rounded-xl shadow-sm border border-slate-200 p-4 mt-6">
            <button
              onClick={() => navigateWeek(-1)}
              className="flex items-center space-x-2 px-3 py-2 text-slate-600 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors duration-200"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Week</span>
            </button>

            <div className="text-center">
              <p className="text-sm text-slate-500">Week {currentWeekNum}, {currentYear}</p>
              <p className="text-lg font-semibold text-slate-800">
                {weeklyPerformanceService.formatWeekRange(weekStartDate)}
              </p>
              {hasData && (
                <div className="flex items-center justify-center space-x-4 mt-2 text-xs text-slate-500">
                  <span>Consolidated: {performances.length}</span>
                  <span>•</span>
                  <span>Raw: {rawPerformances.length}</span>
                </div>
              )}
            </div>

            <button
              onClick={() => navigateWeek(1)}
              className="flex items-center space-x-2 px-3 py-2 text-slate-600 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors duration-200"
            >
              <span>Next Week</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Forms */}
        {showForm && (
          <div className="mb-8">
            <WeeklyPerformanceForm
              menuId={menuId}
              onSubmit={handleFormSubmit}
              onCancel={handleFormCancel}
              loading={loading}
            />
          </div>
        )}

        {showUploader && (
          <div className="mb-8">
            <CSVUploader
              menuId={menuId}
              onUploadSuccess={handleUploadSuccess}
              onError={handleUploadError}
              onBulkCreate={handleBulkCreate}
            />
            <div className="mt-4">
              <button
                onClick={() => setShowUploader(false)}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors duration-200"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Charts and Data Display */}
        {!showForm && !showUploader && !connectionError && (
          <div className="space-y-8">
            {/* Current Week Performance Chart */}
            {performances.length > 0 && (
              <PerformanceChart
                data={performances}
                title={`Current Week Performance (Week ${currentWeekNum})`}
              />
            )}

            {/* Week Comparison Chart */}
            {performances.length > 0 && previousWeekData.length > 0 && (
              <PerformanceChart
                data={performances}
                comparisonData={previousWeekData}
                title={`Week Comparison: Current vs Previous`}
              />
            )}

            {/* Data Table */}
            {hasData && (
              <DataTable
                data={performances}
                rawData={rawPerformances}
                showRawData={showRawData}
                onToggleView={() => setShowRawData(!showRawData)}
                weekStartDate={weekStartDate}
              />
            )}

            {/* 3-Week Trend Analysis */}
            {(previousWeekData.length > 0 || performances.length > 0 || nextWeekData.length > 0) && (
              <TrendAnalysis
                previousWeekData={previousWeekData}
                currentWeekData={performances}
                nextWeekData={nextWeekData}
                currentWeekNum={currentWeekNum}
              />
            )}

            {/* Empty State */}
            {!hasData && !loading && (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
                <FileText className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-900 mb-2">No Performance Data</h3>
                <p className="text-slate-500 mb-6">
                  No performance data found for week {currentWeekNum}. Start by adding some data or uploading a CSV file.
                </p>
                <div className="flex items-center justify-center space-x-3">
                  <button
                    onClick={() => setShowForm(true)}
                    className="flex items-center space-x-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-6 py-2 rounded-lg transition-all duration-200"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Data</span>
                  </button>
                  <button
                    onClick={() => setShowUploader(true)}
                    className="flex items-center space-x-2 bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition-colors duration-200"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Import Data</span>
                  </button>
                </div>
              </div>
            )}

            {/* Loading State */}
            {loading && (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
                <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-slate-600">Loading performance data...</p>
              </div>
            )}
          </div>
        )}

        {/* Delete Week Confirmation Modal */}
        <DeleteConfirmationModal
          isOpen={showDeleteWeekModal}
          onClose={() => setShowDeleteWeekModal(false)}
          onConfirm={handleDeleteWeek}
          loading={loading}
          title="Clear Week Data"
          message={`Are you sure you want to delete all performance data for week ${currentWeekNum} (${weeklyPerformanceService.formatWeekRange(weekStartDate)})? This will delete ${rawPerformances.length} record${rawPerformances.length > 1 ? 's' : ''} and cannot be undone.`}
        />
      </main>
    </div>
  );
}