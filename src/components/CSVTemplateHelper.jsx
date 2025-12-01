// src/components/CSVTemplateHelper.js

import React, { useState } from 'react';
import { Download, FileText, Info, CheckCircle, AlertTriangle } from 'lucide-react';

function CSVTemplateHelper({ menuId, onBulkCreate }) {
  const [showInstructions, setShowInstructions] = useState(false);

  // CSV template data
  const csvTemplate = [
    {
      week_start_date: '2024-01-01',
      record_identifier: 'outlet_a_morning',
      biller: 1200.50,
      transaksi: 2500.75,
      v_sum: 3700.25,
      v_base: 4500.00,
      notes: 'Sample data for Outlet A Morning Shift'
    },
    {
      week_start_date: '2024-01-01',
      record_identifier: 'outlet_a_afternoon',
      biller: 1800.25,
      transaksi: 3200.50,
      v_sum: 5000.75,
      v_base: 6200.00,
      notes: 'Sample data for Outlet A Afternoon Shift'
    },
    {
      week_start_date: '2024-01-08',
      record_identifier: 'outlet_b_morning',
      biller: 1150.75,
      transaksi: 2400.25,
      v_sum: 3550.00,
      v_base: 4350.50,
      notes: 'Sample data for Outlet B Morning Shift'
    }
  ];

  const downloadCSVTemplate = () => {
    const headers = Object.keys(csvTemplate[0]);
    const csvContent = [
      headers.join(','),
      ...csvTemplate.map(row => 
        headers.map(header => {
          const value = row[header];
          // Handle values that might contain commas
          return typeof value === 'string' && value.includes(',') 
            ? `"${value}"` 
            : value;
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `weekly_performance_template_menu_${menuId}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const createSampleData = async () => {
    try {
      await onBulkCreate(csvTemplate);
    } catch (error) {
      console.error('Error creating sample data:', error);
    }
  };

  const csvFields = [
    {
      name: 'week_start_date',
      description: 'Week start date in YYYY-MM-DD format (Monday)',
      example: '2024-01-01',
      required: true,
      type: 'date'
    },
    {
      name: 'record_identifier',
      description: 'Unique identifier for the record (e.g., outlet_shift)',
      example: 'outlet_a_morning',
      required: true,
      type: 'text'
    },
    {
      name: 'biller',
      description: 'Biller amount in decimal format',
      example: '1200.50',
      required: true,
      type: 'number'
    },
    {
      name: 'transaksi',
      description: 'Transaction amount in decimal format',
      example: '2500.75',
      required: true,
      type: 'number'
    },
    {
      name: 'v_sum',
      description: 'V-Sum amount in decimal format',
      example: '3700.25',
      required: true,
      type: 'number'
    },
    {
      name: 'v_base',
      description: 'V-Base amount in decimal format',
      example: '4500.00',
      required: true,
      type: 'number'
    },
    {
      name: 'notes',
      description: 'Optional notes or description',
      example: 'Morning shift performance',
      required: false,
      type: 'text'
    }
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-800">CSV Template & Bulk Operations</h3>
        <button
          onClick={() => setShowInstructions(!showInstructions)}
          className="flex items-center space-x-2 text-slate-600 hover:text-orange-600 transition-colors duration-200"
        >
          <Info className="w-4 h-4" />
          <span className="text-sm">Instructions</span>
        </button>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3 mb-6">
        <button
          onClick={downloadCSVTemplate}
          className="flex items-center space-x-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors duration-200"
        >
          <Download className="w-4 h-4" />
          <span>Download Template</span>
        </button>

        <button
          onClick={createSampleData}
          className="flex items-center space-x-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition-colors duration-200"
        >
          <CheckCircle className="w-4 h-4" />
          <span>Create Sample Data</span>
        </button>
      </div>

      {/* Instructions Panel */}
      {showInstructions && (
        <div className="border border-orange-200 rounded-lg p-4 bg-orange-50 mb-4">
          <div className="flex items-start space-x-2 mb-3">
            <FileText className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-medium text-orange-800 mb-2">CSV Upload Instructions</h4>
              <div className="text-sm text-orange-700 space-y-2">
                <p>1. Download the CSV template using the button above</p>
                <p>2. Fill in your data following the format shown in the template</p>
                <p>3. Save the file as CSV format</p>
                <p>4. Upload the file using the drag & drop area</p>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <h5 className="font-medium text-orange-800 mb-2">Important Notes:</h5>
            <ul className="text-sm text-orange-700 space-y-1 list-disc list-inside">
              <li>Week start date must be a Monday in YYYY-MM-DD format</li>
              <li>All numeric fields must use decimal points (not commas)</li>
              <li>Record identifiers should be unique within the same week</li>
              <li>File size limit: 5MB</li>
            </ul>
          </div>
        </div>
      )}

      {/* Field Reference */}
      <div className="space-y-4">
        <h4 className="font-medium text-slate-700">CSV Field Reference</h4>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-2 px-3 font-medium text-slate-600">Field Name</th>
                <th className="text-left py-2 px-3 font-medium text-slate-600">Type</th>
                <th className="text-left py-2 px-3 font-medium text-slate-600">Required</th>
                <th className="text-left py-2 px-3 font-medium text-slate-600">Example</th>
                <th className="text-left py-2 px-3 font-medium text-slate-600">Description</th>
              </tr>
            </thead>
            <tbody>
              {csvFields.map((field, index) => (
                <tr key={index} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-2 px-3">
                    <code className="bg-slate-100 px-2 py-1 rounded text-xs font-mono">
                      {field.name}
                    </code>
                  </td>
                  <td className="py-2 px-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      field.type === 'date' ? 'bg-blue-100 text-blue-800' :
                      field.type === 'number' ? 'bg-green-100 text-green-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {field.type}
                    </span>
                  </td>
                  <td className="py-2 px-3">
                    {field.required ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : (
                      <div className="w-4 h-4 border border-slate-300 rounded-full" />
                    )}
                  </td>
                  <td className="py-2 px-3 font-mono text-xs bg-slate-50 rounded">
                    {field.example}
                  </td>
                  <td className="py-2 px-3 text-slate-600">
                    {field.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Data Validation Tips */}
      <div className="mt-6 p-4 bg-slate-50 rounded-lg">
        <div className="flex items-start space-x-2">
          <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
          <div>
            <h5 className="font-medium text-slate-800 mb-2">Data Validation Tips</h5>
            <ul className="text-sm text-slate-600 space-y-1">
              <li>• Ensure all monetary values are positive numbers</li>
              <li>• Use consistent record identifier naming convention</li>
              <li>• Verify that week_start_date is actually a Monday</li>
              <li>• Remove any special characters from text fields</li>
              <li>• Check for duplicate record identifiers within the same week</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CSVTemplateHelper;