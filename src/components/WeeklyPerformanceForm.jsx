// src/components/WeeklyPerformanceForm.js

import React, { useState, useEffect } from 'react';
import { CheckCircle } from 'lucide-react';
import { weeklyPerformanceService } from '../services/weeklyPerformanceApi';

export default function WeeklyPerformanceForm({ 
  onSubmit, 
  onCancel, 
  loading, 
  menuId, 
  editData = null, 
  mode = 'create' 
}) {
  const [formData, setFormData] = useState({
    week_start_date: '',
    biller: '',
    transaksi: '',
    volume: '',
    v_base: '',
    notes: ''
  });

  useEffect(() => {
    if (editData && mode === 'edit') {
      setFormData({
        week_start_date: editData.week_start_date || '',
        biller: editData.biller || '',
        transaksi: editData.transaksi?.toString() || '',
        volume: editData.volume?.toString() || '',
        v_base: editData.v_base?.toString() || '',
        notes: editData.notes || ''
      });
    }
  }, [editData, mode]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    try {
      const transaksi = parseFloat(formData.transaksi);
      const volume = parseFloat(formData.volume);
      const v_base = parseFloat(formData.v_base);
      
      if (transaksi > 1000000 || volume > 1000000 || v_base > 1000000) {
        alert('Nilai terlalu besar! Maksimal 1,000,000 untuk setiap field.');
        return;
      }
      
      if (transaksi < 0 || volume < 0 || v_base < 0) {
        alert('Nilai tidak boleh negatif!');
        return;
      }
      
      const submissionData = {
        menuId: parseInt(menuId),
        week_start_date: formData.week_start_date,
        biller: formData.biller,
        transaksi: transaksi,
        volume: volume,
        v_base: v_base,
        notes: formData.notes || ''
      };

      weeklyPerformanceService.validatePerformanceData(submissionData);
      onSubmit(submissionData);
    } catch (error) {
      console.error('Form validation error:', error);
      alert(error.message);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">
        {mode === 'edit' ? 'Edit Performance Data' : 'Add Weekly Performance Data'}
      </h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Week Start Date</label>
            <input
              type="date"
              name="week_start_date"
              value={formData.week_start_date}
              onChange={handleChange}
              required
              disabled={mode === 'edit'}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 disabled:bg-slate-100"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Biller</label>
            <input
              type="text"
              name="biller"
              value={formData.biller}
              onChange={handleChange}
              placeholder="e.g., GoPay, OVO, DANA"
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Transaksi</label>
            <input
              type="number"
              step="0.01"
              name="transaksi"
              value={formData.transaksi}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Volume</label>
            <input
              type="number"
              step="0.01"
              name="volume"
              value={formData.volume}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">V-Base</label>
            <input
              type="number"
              step="0.01"
              name="v_base"
              value={formData.v_base}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows={3}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            placeholder="Additional notes..."
          />
        </div>

        <div className="flex items-center space-x-3 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center space-x-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-6 py-2 rounded-lg transition-all duration-200 disabled:opacity-50"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>{mode === 'edit' ? 'Updating...' : 'Saving...'}</span>
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                <span>{mode === 'edit' ? 'Update Data' : 'Save Data'}</span>
              </>
            )}
          </button>
          
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors duration-200"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}