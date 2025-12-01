import { useState, useCallback } from 'react';


export const useWeeklyPerformance = (menuId) => {
  const [performances, setPerformances] = useState([]);
  const [rawPerformances, setRawPerformances] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [summary, setSummary] = useState(null);
  const [consolidationInfo, setConsolidationInfo] = useState(null);

  // API Base URL
  const API_BASE_URL = 'http://localhost:3000';

  // API Request helper
  const apiRequest = async (endpoint, options = {}) => {
    const url = `${API_BASE_URL}${endpoint}`;

    // Get token if available
    let token;
    try {
      token = localStorage?.getItem('token');
    } catch (error) {
      console.warn('localStorage not available:', error);
    }

    const config = {
      headers: {
        ...(options.body instanceof FormData
          ? {} // Don't set Content-Type for FormData
          : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);

      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch {
          // Ignore JSON parsing errors for error messages
        }
        
        throw new Error(errorMessage);
      }

      if (response.status === 204 || response.headers.get('content-length') === '0') {
        return null;
      }

      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      }
      
      return response;
    } catch (error) {
      console.error('API Request Error:', error);
      
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        throw new Error('Cannot connect to server. Please check if the backend is running.');
      }
      
      throw error;
    }
  };

  // Clear error function
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Get CONSOLIDATED performances for specific week (billers with same name are summed)
  const getWeekPerformances = useCallback(async (weekStartDate, useConsolidated = true) => {
    if (!menuId) return [];

    setLoading(true);
    setError(null);
    
    try {
      // Choose endpoint based on whether we want consolidated data
      const endpoint = useConsolidated 
        ? `/weekly-performances/week-consolidated/${menuId}/${weekStartDate}`
        : `/weekly-performances/week/${menuId}/${weekStartDate}`;
        
      const result = await apiRequest(endpoint, { method: 'GET' });
      
      // Always return an array
      let data = [];
      if (Array.isArray(result)) {
        data = result;
      } else if (result && Array.isArray(result.data)) {
        data = result.data;
      } else if (result && typeof result === 'object' && result.id) {
        data = [result];
      }
      
      // Update state based on type of data requested
      if (useConsolidated) {
        setPerformances(data);
      } else {
        setRawPerformances(data);
      }
      
      return data;
    } catch (err) {
      const errorMessage = err.message || 'Failed to fetch week performances';
      setError(errorMessage);
      console.error('Error fetching week performances:', err);
      
      // Return mock data when backend is not available (for development)
      const mockData = [
        {
          id: 1,
          biller: 'GoPay',
          transaksi: 150000,
          volume: 220000, // Updated from v_sum to volume
          v_base: 200000,
          notes: 'Consolidated data',
          record_count: 2 // Shows this is consolidated from 2 records
        },
        {
          id: 2,
          biller: 'OVO',
          transaksi: 180000,
          volume: 250000, // Updated from v_sum to volume
          v_base: 230000,
          notes: 'Single record',
          record_count: 1
        }
      ];
      
      if (useConsolidated) {
        setPerformances(mockData);
      } else {
        setRawPerformances(mockData);
      }
      
      return mockData;
    } finally {
      setLoading(false);
    }
  }, [menuId]);

  // Get raw (non-consolidated) performances
  const getRawWeekPerformances = useCallback(async (weekStartDate) => {
    return getWeekPerformances(weekStartDate, false);
  }, [getWeekPerformances]);

  // Create single performance with volume field
  const createPerformance = useCallback(async (performanceData) => {
    setLoading(true);
    setError(null);
    
    try {
      // Validate data before sending with updated fields
      validatePerformanceData(performanceData);
      
      // Ensure correct field names (volume instead of v_sum)
      const correctedData = {
        ...performanceData,
        volume: performanceData.volume || performanceData.v_sum || 0
      };
      delete correctedData.v_sum; // Remove old field if present
      
      const newPerformance = await apiRequest('/weekly-performances', {
        method: 'POST',
        body: JSON.stringify(correctedData)
      });
      
      // Update local state - refresh consolidated data
      const weekStart = getWeekStartDate(new Date(performanceData.week_start_date));
      await getWeekPerformances(weekStart, true);
      
      return newPerformance;
    } catch (err) {
      const errorMessage = err.message || 'Failed to create performance';
      setError(errorMessage);
      console.error('Error creating performance:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [getWeekPerformances]);

  // Create bulk performances with consolidation option
  const createBulkPerformances = useCallback(async (data, consolidateBillers = true) => {
    if (!menuId) return;

    setLoading(true);
    setError(null);
    
    try {
      // Validate each item in bulk data and correct field names
      const correctedData = data.map(item => {
        const correctedItem = {
          ...item,
          menuId,
          volume: item.volume || item.v_sum || 0
        };
        delete correctedItem.v_sum; // Remove old field if present
        
        validatePerformanceData(correctedItem);
        return correctedItem;
      });

      // Get consolidation preview
      const preview = getConsolidationPreview(correctedData);
      setConsolidationInfo(preview);

      const result = await apiRequest('/weekly-performances/bulk', {
        method: 'POST',
        body: JSON.stringify({
          menuId,
          data: correctedData.map(({ menuId, ...item }) => item), // Remove menuId from individual items
          consolidate_billers: consolidateBillers
        })
      });
      
      // Refresh consolidated data
      if (correctedData.length > 0) {
        const weekStart = getWeekStartDate(new Date(correctedData[0].week_start_date));
        await getWeekPerformances(weekStart, true);
      }
      
      return result;
    } catch (err) {
      const errorMessage = err.message || 'Failed to create bulk performances';
      setError(errorMessage);
      console.error('Error creating bulk performances:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [menuId, getWeekPerformances]);

  // Upload CSV with consolidation
  const uploadCSV = useCallback(async (file, consolidate = true) => {
    if (!menuId) return;

    setLoading(true);
    setError(null);
    
    try {
      // Validate file
      if (!file) {
        throw new Error('No file selected');
      }
      
      if (!file.name.toLowerCase().endsWith('.csv')) {
        throw new Error('Please select a CSV file');
      }

      const formData = new FormData();
      formData.append('file', file);

      const result = await apiRequest(`/weekly-performances/upload-csv/${menuId}?consolidate=${consolidate}`, {
        method: 'POST',
        body: formData
      });
      
      // Update consolidation info from response
      if (result.consolidated !== undefined) {
        setConsolidationInfo({
          original: result.original_count || 0,
          consolidated: result.imported_count || 0,
          wasConsolidated: result.consolidated
        });
      }
      
      return result;
    } catch (err) {
      const errorMessage = err.message || 'Failed to upload CSV';
      setError(errorMessage);
      console.error('Error uploading CSV:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [menuId]);

  // Get summary with updated volume field
  const getSummary = useCallback(async (year) => {
    if (!menuId) return;

    setLoading(true);
    setError(null);
    
    try {
      let endpoint = `/weekly-performances/summary/${menuId}`;
      if (year) endpoint += `?year=${year}`;
      
      const result = await apiRequest(endpoint, { method: 'GET' });
      
      let summaryData = null;
      if (result && typeof result === 'object') {
        summaryData = {
          averageTransaksi: parseFloat(result.averageTransaksi) || parseFloat(result.avg_transaksi) || 0,
          averageVolume: parseFloat(result.averageVolume) || parseFloat(result.avg_volume) || parseFloat(result.averageVSum) || parseFloat(result.avg_v_sum) || 0,
          averageVBase: parseFloat(result.averageVBase) || parseFloat(result.avg_v_base) || 0,
          totalTransaksi: parseFloat(result.totalTransaksi) || parseFloat(result.total_transaksi) || 0,
          totalVolume: parseFloat(result.totalVolume) || parseFloat(result.total_volume) || parseFloat(result.totalVSum) || parseFloat(result.total_v_sum) || 0,
          totalVBase: parseFloat(result.totalVBase) || parseFloat(result.total_v_base) || 0,
          uniqueBillersCount: parseInt(result.uniqueBillersCount) || parseInt(result.unique_billers_count) || 0,
          ...result
        };
      }
      
      setSummary(summaryData);
      return summaryData;
    } catch (err) {
      const errorMessage = err.message || 'Failed to fetch summary';
      setError(errorMessage);
      console.error('Error fetching summary:', err);
      
      // Return mock data when backend is not available
      const mockSummary = {
        averageTransaksi: 165000,
        averageVolume: 235000, // Updated from averageVSum
        averageVBase: 215000,
        totalTransaksi: 330000,
        totalVolume: 470000, // Updated from totalVSum
        totalVBase: 430000,
        uniqueBillersCount: 2
      };
      setSummary(mockSummary);
      return mockSummary;
    } finally {
      setLoading(false);
    }
  }, [menuId]);

  // Check if a biller will be consolidated
  const checkBillerConsolidation = useCallback(async (weekStartDate, billerName) => {
    if (!menuId || !billerName) return { willConsolidate: false, existingRecords: 0 };

    try {
      const rawRecords = await getRawWeekPerformances(weekStartDate);
      const existingBillers = rawRecords.filter(record => 
        record.biller.toLowerCase().trim() === billerName.toLowerCase().trim()
      );
      
      return {
        willConsolidate: existingBillers.length > 0,
        existingRecords: existingBillers.length,
        consolidatedData: existingBillers.length > 0 ? {
          totalTransaksi: existingBillers.reduce((sum, record) => sum + (parseFloat(record.transaksi) || 0), 0),
          totalVolume: existingBillers.reduce((sum, record) => sum + (parseFloat(record.volume) || 0), 0),
          totalVBase: existingBillers.reduce((sum, record) => sum + (parseFloat(record.v_base) || 0), 0),
        } : null
      };
    } catch (error) {
      console.error('Error checking biller consolidation:', error);
      return { willConsolidate: false, existingRecords: 0, consolidatedData: null };
    }
  }, [menuId, getRawWeekPerformances]);

  // Get consolidation preview for data
  const getConsolidationPreview = useCallback((data) => {
    if (!Array.isArray(data) || data.length === 0) {
      return { original: 0, consolidated: 0, billers: [] };
    }

    const billerGroups = new Map();
    
    data.forEach(item => {
      const billerKey = (item.biller || '').toLowerCase().trim();
      if (!billerGroups.has(billerKey)) {
        billerGroups.set(billerKey, {
          originalName: item.biller,
          count: 0,
          totalTransaksi: 0,
          totalVolume: 0,
          totalVBase: 0
        });
      }
      
      const group = billerGroups.get(billerKey);
      group.count += 1;
      group.totalTransaksi += parseFloat(item.transaksi) || 0;
      group.totalVolume += parseFloat(item.volume || item.v_sum) || 0; // Support both field names
      group.totalVBase += parseFloat(item.v_base) || 0;
    });

    const consolidatedBillers = Array.from(billerGroups.values())
      .filter(group => group.originalName && group.originalName.trim())
      .map(group => ({
        biller: group.originalName,
        recordCount: group.count,
        consolidatedData: {
          transaksi: group.totalTransaksi,
          volume: group.totalVolume,
          v_base: group.totalVBase
        }
      }));

    return {
      original: data.length,
      consolidated: consolidatedBillers.length,
      billers: consolidatedBillers,
      willConsolidate: data.length > consolidatedBillers.length
    };
  }, []);

  // Validation function (updated for volume field)
  const validatePerformanceData = (data) => {
    const requiredFields = ['menuId', 'week_start_date', 'biller', 'transaksi', 'volume', 'v_base'];
    const missingFields = requiredFields.filter(field => {
      const value = data[field];
      return value === undefined || value === null || value === '';
    });
    
    if (missingFields.length > 0) {
      throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
    }

    // Validate numeric fields (updated to include volume instead of v_sum)
    const numericFields = ['menuId', 'transaksi', 'volume', 'v_base'];
    numericFields.forEach(field => {
      const value = data[field];
      if (typeof value !== 'number' || isNaN(value)) {
        throw new Error(`${field} must be a valid number`);
      }
    });

    // Validate date format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(data.week_start_date)) {
      throw new Error('week_start_date must be in YYYY-MM-DD format');
    }

    // Validate biller is a non-empty string
    if (typeof data.biller !== 'string' || data.biller.trim() === '') {
      throw new Error('biller must be a non-empty string');
    }

    return true;
  };

  // Utility functions
  const getWeekNumber = useCallback((date) => {
    const startOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date - startOfYear) / 86400000;
    return Math.ceil((pastDaysOfYear + startOfYear.getDay() + 1) / 7);
  }, []);

  const getWeekStartDate = useCallback((date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const weekStart = new Date(d.setDate(diff));
    return weekStart.toISOString().split('T')[0]; // Return YYYY-MM-DD format
  }, []);

  const formatWeekRange = useCallback((weekStartDate) => {
    const startDate = new Date(weekStartDate);
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);
    
    return `${startDate.toLocaleDateString('id-ID', { 
      day: 'numeric', 
      month: 'short' 
    })} - ${endDate.toLocaleDateString('id-ID', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    })}`;
  }, []);

  // Calculate local metrics from current performances (updated for volume)
  const calculateLocalMetrics = useCallback(() => {
    if (!performances || performances.length === 0) {
      return {
        totalRecords: 0,
        averageTransaksi: 0,
        averageVolume: 0,
        averageVBase: 0,
        totalTransaksi: 0,
        totalVolume: 0,
        totalVBase: 0,
        uniqueBillers: [],
        uniqueBillersCount: 0
      };
    }

    const totals = performances.reduce((acc, perf) => ({
      transaksi: acc.transaksi + (parseFloat(perf.transaksi) || 0),
      volume: acc.volume + (parseFloat(perf.volume) || parseFloat(perf.v_sum) || 0), // Support both field names
      v_base: acc.v_base + (parseFloat(perf.v_base) || 0)
    }), { transaksi: 0, volume: 0, v_base: 0 });

    const count = performances.length;
    const uniqueBillers = [...new Set(performances.map(perf => perf.biller))].filter(Boolean);

    return {
      totalRecords: count,
      averageTransaksi: totals.transaksi / count,
      averageVolume: totals.volume / count,
      averageVBase: totals.v_base / count,
      totalTransaksi: totals.transaksi,
      totalVolume: totals.volume,
      totalVBase: totals.v_base,
      uniqueBillers: uniqueBillers,
      uniqueBillersCount: uniqueBillers.length
    };
  }, [performances]);

  // Calculate comparison metrics between current and previous data
  const calculateComparisonMetrics = useCallback((currentData, previousData) => {
    if (!currentData || !previousData || currentData.length === 0 || previousData.length === 0) {
      return null;
    }

    const currentMetrics = calculateMetricsForData(currentData);
    const previousMetrics = calculateMetricsForData(previousData);

    const calculateChange = (current, previous) => {
      if (!previous || previous === 0) return null;
      return ((current - previous) / previous) * 100;
    };

    return {
      transaksiChange: calculateChange(currentMetrics.totalTransaksi, previousMetrics.totalTransaksi),
      volumeChange: calculateChange(currentMetrics.totalVolume, previousMetrics.totalVolume),
      vBaseChange: calculateChange(currentMetrics.totalVBase, previousMetrics.totalVBase),
      recordCountChange: calculateChange(currentMetrics.totalRecords, previousMetrics.totalRecords),
      billersCountChange: calculateChange(currentMetrics.uniqueBillersCount, previousMetrics.uniqueBillersCount),
    };
  }, []);

  // Helper function to calculate metrics for any data array
  const calculateMetricsForData = useCallback((data) => {
    if (!data || data.length === 0) {
      return {
        totalRecords: 0,
        totalTransaksi: 0,
        totalVolume: 0,
        totalVBase: 0,
        uniqueBillersCount: 0
      };
    }

    const totals = data.reduce((acc, perf) => ({
      transaksi: acc.transaksi + (parseFloat(perf.transaksi) || 0),
      volume: acc.volume + (parseFloat(perf.volume) || parseFloat(perf.v_sum) || 0),
      v_base: acc.v_base + (parseFloat(perf.v_base) || 0)
    }), { transaksi: 0, volume: 0, v_base: 0 });

    const uniqueBillers = [...new Set(data.map(perf => perf.biller))].filter(Boolean);

    return {
      totalRecords: data.length,
      totalTransaksi: totals.transaksi,
      totalVolume: totals.volume,
      totalVBase: totals.v_base,
      uniqueBillersCount: uniqueBillers.length
    };
  }, []);

  // Delete week performances
  const deleteWeekPerformances = useCallback(async (weekStartDate) => {
    if (!menuId) return;

    setLoading(true);
    setError(null);

    try {
      const result = await apiRequest(`/weekly-performances/week/${menuId}/${weekStartDate}`, {
        method: 'DELETE'
      });

      // Refresh consolidated data
      await getWeekPerformances(weekStartDate, true);

      return result;
    } catch (err) {
      const errorMessage = err.message || 'Failed to delete week performances';
      setError(errorMessage);
      console.error('Error deleting week performances:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [menuId, getWeekPerformances]);

  // Get weekly aggregate data
  const getWeeklyAggregate = useCallback(async (weekStartDate) => {
    if (!menuId) return null;

    try {
      const result = await apiRequest(`/weekly-performances/aggregate/${menuId}/${weekStartDate}`, {
        method: 'GET'
      });
      return result;
    } catch (err) {
      console.error('Error fetching weekly aggregate:', err);
      return null;
    }
  }, [menuId]);

  // Get weekly comparison data
  const getWeeklyComparison = useCallback(async (weekStartDate) => {
    if (!menuId) return null;

    try {
      const result = await apiRequest(`/weekly-performances/aggregate-comparison/${menuId}/${weekStartDate}`, {
        method: 'GET'
      });
      return result;
    } catch (err) {
      console.error('Error fetching weekly comparison:', err);
      return null;
    }
  }, [menuId]);

  return {
    // State
    performances, // Consolidated performances (billers with same name are summed)
    rawPerformances, // Raw performances (individual records)
    loading,
    error,
    summary,
    consolidationInfo,

    // Actions
    getWeekPerformances, // Get consolidated performances by default
    getRawWeekPerformances, // Get individual records
    createPerformance,
    createBulkPerformances,
    uploadCSV,
    getSummary,
    deleteWeekPerformances,
    getWeeklyAggregate,
    getWeeklyComparison,
    clearError,

    // Consolidation-specific functions
    checkBillerConsolidation,
    getConsolidationPreview,

    // Utilities
    calculateLocalMetrics,
    calculateComparisonMetrics,
    calculateMetricsForData,
    getWeekNumber,
    getWeekStartDate,
    formatWeekRange,
    validatePerformanceData,

    // Computed values
    totalRecords: performances.length,
    hasData: performances.length > 0,
    hasRawData: rawPerformances.length > 0,
    localMetrics: calculateLocalMetrics(),
    
    // Consolidation status
    isConsolidated: performances.length < rawPerformances.length,
    consolidationSavings: rawPerformances.length - performances.length
  };
};