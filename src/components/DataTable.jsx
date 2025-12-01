// src/components/DataTable.js

import React from 'react';
import { FileText, Eye, EyeOff } from 'lucide-react';

export default function DataTable({ 
  data, 
  showRawData = false,
  rawData = [],
  onToggleView,
  weekStartDate
}) {
  const displayData = showRawData ? rawData : data;

  if (displayData.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
        <FileText className="w-12 h-12 text-slate-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-slate-900 mb-2">No Data Found</h3>
        <p className="text-slate-500">
          No {showRawData ? 'raw' : 'consolidated'} performance data found for this week.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h3 className="text-lg font-semibold text-slate-800">
              {showRawData ? 'Raw Data Records' : 'Consolidated Data'} 
              <span className="ml-2 text-sm text-slate-500">
                ({displayData.length} record{displayData.length > 1 ? 's' : ''})
              </span>
            </h3>
            
            {rawData.length > 0 && (
              <button
                onClick={onToggleView}
                className="flex items-center space-x-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors duration-200"
              >
                {showRawData ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                <span className="text-sm">
                  {showRawData ? 'Show Consolidated' : 'Show Raw Data'}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Biller
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Transaksi
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Volume
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                V-Base
              </th>
              {!showRawData && (
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Records
                </th>
              )}
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Notes
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {displayData.map((performance, index) => (
              <tr key={performance.id || index} className="hover:bg-slate-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                  {performance.biller}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                  {new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: 'IDR'
                  }).format(parseFloat(performance.transaksi) || 0)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                  {new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: 'IDR'
                  }).format(parseFloat(performance.volume) || 0)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                  {new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: 'IDR'
                  }).format(parseFloat(performance.v_base) || 0)}
                </td>
                {!showRawData && (
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {performance.record_count || 1} record{(performance.record_count || 1) > 1 ? 's' : ''}
                    </span>
                  </td>
                )}
                <td className="px-6 py-4 text-sm text-slate-500 max-w-xs truncate">
                  {performance.notes || '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}