const API_BASE_URL = 'http://localhost:3000';

class WeeklyPerformanceApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;

    let token;
    try {
      token = localStorage?.getItem('token');
    } catch (error) {
      console.warn('localStorage not available:', error);
    }

    const config = {
      headers: {
        ...(options.body instanceof FormData
          ? {} 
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
          // Ignore JSON parsing errors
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
  }
}

const apiService = new WeeklyPerformanceApiService();

export const weeklyPerformanceService = {
  // Get consolidated weekly records
  async getWeekPerformances(menuId, weekStartDate) {
    try {
      const result = await apiService.request(`/weekly-performances/week-consolidated/${menuId}/${weekStartDate}`, {
        method: 'GET'
      });
      
      if (Array.isArray(result)) return result;
      if (result && Array.isArray(result.data)) return result.data;
      if (result && typeof result === 'object' && result.id) return [result];
      return [];
    } catch (error) {
      console.error('Error fetching week performances:', error);
      return [];
    }
  },

  // Get raw performances (individual records)
  async getRawWeekPerformances(menuId, weekStartDate) {
    try {
      const result = await apiService.request(`/weekly-performances/week/${menuId}/${weekStartDate}`, {
        method: 'GET'
      });
      
      if (Array.isArray(result)) return result;
      if (result && Array.isArray(result.data)) return result.data;
      if (result && typeof result === 'object' && result.id) return [result];
      return [];
    } catch (error) {
      console.error('Error fetching raw week performances:', error);
      return [];
    }
  },

  // Create single performance
  createPerformance: async function(performanceData) {
    return apiService.request('/weekly-performances', {
      method: 'POST',
      body: JSON.stringify(performanceData)
    });
  },

  // Create bulk performances
  createBulkPerformances: async function(menuId, data, consolidateBillers = true) {
    const correctedData = data.map(item => {
      const correctedItem = {
        ...item,
        volume: item.volume || item.v_sum || 0
      };
      delete correctedItem.v_sum;
      return correctedItem;
    });

    return apiService.request('/weekly-performances/bulk', {
      method: 'POST',
      body: JSON.stringify({
        menuId,
        data: correctedData,
        consolidate_billers: consolidateBillers
      })
    });
  },

  // Upload CSV
  uploadCSV: async function(menuId, file, consolidate = true) {
    const formData = new FormData();
    formData.append('file', file);
    
    return apiService.request(`/weekly-performances/upload-csv/${menuId}?consolidate=${consolidate}`, {
      method: 'POST',
      body: formData
    });
  },

  // Delete all performances for a week
  deleteWeekPerformances: async function(menuId, weekStartDate) {
    return apiService.request(`/weekly-performances/week/${menuId}/${weekStartDate}`, {
      method: 'DELETE'
    });
  },

  validatePerformanceData: (data) => {
    const requiredFields = ['menuId', 'week_start_date', 'biller', 'transaksi', 'volume', 'v_base'];
    const missingFields = requiredFields.filter(field => {
      const value = data[field];
      return value === undefined || value === null || value === '';
    });
    
    if (missingFields.length > 0) {
      throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
    }

    const numericFields = ['menuId', 'transaksi', 'volume', 'v_base'];
    numericFields.forEach(field => {
      const value = data[field];
      if (typeof value !== 'number' || isNaN(value)) {
        throw new Error(`${field} must be a valid number`);
      }
    });

    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(data.week_start_date)) {
      throw new Error('week_start_date must be in YYYY-MM-DD format');
    }

    return true;
  },

  getWeekNumber: (date) => {
    const startOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date - startOfYear) / 86400000;
    return Math.ceil((pastDaysOfYear + startOfYear.getDay() + 1) / 7);
  },

  getWeekStartDate: (date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const weekStart = new Date(d.setDate(diff));
    return weekStart.toISOString().split('T')[0];
  },

  formatWeekRange: (weekStartDate) => {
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
  }
};