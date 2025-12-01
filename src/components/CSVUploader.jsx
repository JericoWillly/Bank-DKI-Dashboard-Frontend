// src/components/CSVUploader.js

import React, { useState } from 'react';
import { Upload, Plus, CheckCircle, X, Database } from 'lucide-react';
import { weeklyPerformanceService } from '../services/weeklyPerformanceApi';

export default function CSVUploader({ menuId, onUploadSuccess, onError, onBulkCreate }) {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState(null);
  const [showBulkForm, setShowBulkForm] = useState(false);
  const [bulkData, setBulkData] = useState([]);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === 'text/csv' || droppedFile.name.endsWith('.csv')) {
        setFile(droppedFile);
      } else {
        onError('Please select a CSV file');
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type === 'text/csv' || selectedFile.name.endsWith('.csv')) {
        setFile(selectedFile);
      } else {
        onError('Please select a CSV file');
      }
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    
    setUploading(true);
    try {
      const result = await weeklyPerformanceService.uploadCSV(menuId, file, true);
      const message = result.message || result.imported_count 
        ? `CSV uploaded successfully! ${result.imported_count || 0} records imported. ${result.consolidated ? 'Duplicate billers were consolidated.' : ''}`
        : 'CSV uploaded successfully!';
      onUploadSuccess(message);
      setFile(null);
    } catch (error) {
      console.error('Upload error:', error);
      onError(error.message || 'Failed to upload CSV');
    } finally {
      setUploading(false);
    }
  };

  const addBulkDataRow = () => {
    setBulkData([...bulkData, {
      week_start_date: '',
      biller: '',
      transaksi: '',
      volume: '',
      v_base: '',
      notes: ''
    }]);
  };

  const removeBulkDataRow = (index) => {
    setBulkData(bulkData.filter((_, i) => i !== index));
  };

  const updateBulkDataRow = (index, field, value) => {
    const newBulkData = [...bulkData];
    newBulkData[index][field] = value;
    setBulkData(newBulkData);
  };

  const handleBulkSubmit = async () => {
    if (bulkData.length === 0) return;
    
    try {
      const processedData = bulkData.map(item => ({
        ...item,
        transaksi: parseFloat(item.transaksi) || 0,
        volume: parseFloat(item.volume) || 0,
        v_base: parseFloat(item.v_base) || 0
      }));

      await onBulkCreate(processedData);
      setBulkData([]);
      setShowBulkForm(false);
    } catch (error) {
      onError(error.message || 'Failed to create bulk data');
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-800">Data Import & Bulk Operations</h3>
        <div className="flex space-x-2">
          <button
            onClick={() => setShowBulkForm(!showBulkForm)}
            className="flex items-center space-x-2 bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-lg transition-colors duration-200"
          >
            <Database className="w-4 h-4" />
            <span>Bulk Input</span>
          </button>
        </div>
      </div>
      
      {/* CSV Template Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
        <h4 className="text-sm font-medium text-blue-800 mb-2">CSV Format Required:</h4>
        <p className="text-xs text-blue-700 mb-2">Headers: week_start_date, biller, transaksi, volume, v_base, notes</p>
        <p className="text-xs text-blue-600">
          <strong>Note:</strong> Billers with the same name in the same week will be automatically consolidated (summed together).
        </p>
      </div>

      {showBulkForm && (
        <div className="mb-6 p-4 border border-purple-200 rounded-lg bg-purple-50">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-md font-medium text-purple-800">Bulk Data Input</h4>
            <button
              onClick={addBulkDataRow}
              className="flex items-center space-x-1 bg-purple-500 text-white px-3 py-1 rounded text-sm hover:bg-purple-600"
            >
              <Plus className="w-3 h-3" />
              <span>Add Row</span>
            </button>
          </div>
          
          {bulkData.length > 0 && (
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {bulkData.map((row, index) => (
                <div key={index} className="grid grid-cols-6 gap-2 items-center bg-white p-2 rounded border">
                  <input
                    type="date"
                    value={row.week_start_date}
                    onChange={(e) => updateBulkDataRow(index, 'week_start_date', e.target.value)}
                    className="px-2 py-1 border border-slate-300 rounded text-xs"
                    placeholder="Date"
                  />
                  <input
                    type="text"
                    value={row.biller}
                    onChange={(e) => updateBulkDataRow(index, 'biller', e.target.value)}
                    className="px-2 py-1 border border-slate-300 rounded text-xs"
                    placeholder="Biller"
                  />
                  <input
                    type="number"
                    value={row.transaksi}
                    onChange={(e) => updateBulkDataRow(index, 'transaksi', e.target.value)}
                    className="px-2 py-1 border border-slate-300 rounded text-xs"
                    placeholder="Transaksi"
                  />
                  <input
                    type="number"
                    value={row.volume}
                    onChange={(e) => updateBulkDataRow(index, 'volume', e.target.value)}
                    className="px-2 py-1 border border-slate-300 rounded text-xs"
                    placeholder="Volume"
                  />
                  <input
                    type="number"
                    value={row.v_base}
                    onChange={(e) => updateBulkDataRow(index, 'v_base', e.target.value)}
                    className="px-2 py-1 border border-slate-300 rounded text-xs"
                    placeholder="V-Base"
                  />
                  <button
                    onClick={() => removeBulkDataRow(index)}
                    className="text-red-500 hover:text-red-700 p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
          
          {bulkData.length > 0 && (
            <div className="flex items-center space-x-2 mt-4">
              <button
                onClick={handleBulkSubmit}
                className="flex items-center space-x-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition-colors duration-200"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Submit Bulk Data</span>
              </button>
              <button
                onClick={() => setBulkData([])}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors duration-200"
              >
                Clear All
              </button>
            </div>
          )}
        </div>
      )}
      
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors duration-200 ${
          dragActive 
            ? 'border-orange-500 bg-orange-50' 
            : 'border-slate-300 hover:border-orange-400'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4" />
        
        {file ? (
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-800">{file.name}</p>
            <p className="text-xs text-slate-500">
              {(file.size / 1024).toFixed(1)} KB
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-slate-600">Drag and drop your CSV file here, or</p>
            <label className="inline-block cursor-pointer text-orange-600 hover:text-orange-700 font-medium">
              browse files
              <input
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>
        )}
      </div>

      {file && (
        <div className="mt-4 flex items-center space-x-3">
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="flex items-center space-x-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition-colors duration-200 disabled:opacity-50"
          >
            {uploading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                <span>Upload CSV</span>
              </>
            )}
          </button>
          
          <button
            onClick={() => setFile(null)}
            className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors duration-200"
          >
            Remove
          </button>
        </div>
      )}
    </div>
  );
}