// src/components/TrendAnalysis.js

import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function TrendAnalysis({ 
  previousWeekData = [], 
  currentWeekData = [], 
  nextWeekData = [], 
  currentWeekNum 
}) {
  // Calculate average values for each week
  const calculateWeekAverage = (data) => {
    if (!data || data.length === 0) return { transaksi: 0, volume: 0, v_base: 0 };
    
    const totals = data.reduce((sum, item) => ({
      transaksi: sum.transaksi + (parseFloat(item.transaksi) || 0),
      volume: sum.volume + (parseFloat(item.volume) || 0),
      v_base: sum.v_base + (parseFloat(item.v_base) || 0)
    }), { transaksi: 0, volume: 0, v_base: 0 });

    return {
      transaksi: totals.transaksi / Math.max(data.length, 1),
      volume: totals.volume / Math.max(data.length, 1),
      v_base: totals.v_base / Math.max(data.length, 1)
    };
  };

  const chartData = [
    {
      week: `Week ${currentWeekNum - 1}`,
      ...calculateWeekAverage(previousWeekData)
    },
    {
      week: `Week ${currentWeekNum}`,
      ...calculateWeekAverage(currentWeekData)
    },
    {
      week: `Week ${currentWeekNum + 1}`,
      ...calculateWeekAverage(nextWeekData)
    }
  ];

  // Calculate trend metrics
  const currentAvg = calculateWeekAverage(currentWeekData);
  const prevAvg = calculateWeekAverage(previousWeekData);

  const calculateChange = (current, previous) => {
    if (!previous || previous === 0) return 0;
    return ((current - previous) / previous) * 100;
  };

  const transaksiChange = calculateChange(currentAvg.transaksi, prevAvg.transaksi);
  const volumeChange = calculateChange(currentAvg.volume, prevAvg.volume);
  const vBaseChange = calculateChange(currentAvg.v_base, prevAvg.v_base);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <h3 className="text-lg font-semibold text-slate-800 mb-6">3-Week Trend Analysis</h3>
      
      <ResponsiveContainer width="100%" height={400}>
        <LineChart
          data={chartData}
          margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis 
            dataKey="week" 
            stroke="#64748b"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis 
            stroke="#64748b"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            domain={[0, 'dataMax']}
            tickFormatter={(value) => {
              if (value >= 1000000) {
                return `${(value / 1000000).toFixed(1)}M`;
              } else if (value >= 1000) {
                return `${(value / 1000).toFixed(1)}K`;
              }
              return value.toString();
            }}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: 'white',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}
            formatter={(value, name) => [
              new Intl.NumberFormat('id-ID', {
                style: 'currency',
                currency: 'IDR',
                notation: value >= 1000000 ? 'compact' : 'standard'
              }).format(value),
              name
            ]}
            labelStyle={{ color: '#475569', fontWeight: '600' }}
          />
          <Legend 
            wrapperStyle={{ paddingTop: '20px' }}
            iconType="line"
          />
          <Line 
            type="monotone" 
            dataKey="transaksi" 
            stroke="#eab308" 
            strokeWidth={3}
            name="Transaksi"
            dot={{ fill: '#eab308', strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6, stroke: '#eab308', strokeWidth: 2, fill: '#fef3c7' }}
          />
          <Line 
            type="monotone" 
            dataKey="volume" 
            stroke="#22c55e" 
            strokeWidth={3}
            name="Volume"
            dot={{ fill: '#22c55e', strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6, stroke: '#22c55e', strokeWidth: 2, fill: '#bbf7d0' }}
          />
          <Line 
            type="monotone" 
            dataKey="v_base" 
            stroke="#3b82f6" 
            strokeWidth={3}
            name="V-Base"
            dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6, stroke: '#3b82f6', strokeWidth: 2, fill: '#bfdbfe' }}
          />
        </LineChart>
      </ResponsiveContainer>
      
      {/* Trend Summary Cards */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-4 rounded-lg border border-yellow-200">
          <h4 className="text-sm font-medium text-yellow-800 mb-1">Transaksi Trend</h4>
          <p className="text-lg font-bold text-yellow-900">
            {new Intl.NumberFormat('id-ID', {
              style: 'currency',
              currency: 'IDR',
              minimumFractionDigits: 0
            }).format(currentAvg.transaksi)}
          </p>
          <p className={`text-sm ${transaksiChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {transaksiChange >= 0 ? '↗' : '↘'} {Math.abs(transaksiChange).toFixed(1)}% from previous week
          </p>
        </div>
        
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg border border-green-200">
          <h4 className="text-sm font-medium text-green-800 mb-1">Volume Trend</h4>
          <p className="text-lg font-bold text-green-900">
            {new Intl.NumberFormat('id-ID', {
              style: 'currency',
              currency: 'IDR',
              minimumFractionDigits: 0
            }).format(currentAvg.volume)}
          </p>
          <p className={`text-sm ${volumeChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {volumeChange >= 0 ? '↗' : '↘'} {Math.abs(volumeChange).toFixed(1)}% from previous week
          </p>
        </div>
        
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-200">
          <h4 className="text-sm font-medium text-blue-800 mb-1">V-Base Trend</h4>
          <p className="text-lg font-bold text-blue-900">
            {new Intl.NumberFormat('id-ID', {
              style: 'currency',
              currency: 'IDR',
              minimumFractionDigits: 0
            }).format(currentAvg.v_base)}
          </p>
          <p className={`text-sm ${vBaseChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {vBaseChange >= 0 ? '↗' : '↘'} {Math.abs(vBaseChange).toFixed(1)}% from previous week
          </p>
        </div>
      </div>
    </div>
  );
}