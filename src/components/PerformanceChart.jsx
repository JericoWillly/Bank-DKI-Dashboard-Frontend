// src/components/PerformanceChart.js

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function PerformanceChart({ data, comparisonData, title }) {
  const chartData = data.map((item, index) => {
    const transaksi = parseFloat(item.transaksi) || 0;
    const volume = parseFloat(item.volume) || 0;
    const v_base = parseFloat(item.v_base) || 0;
    
    const chartItem = {
      name: item.biller || `Record ${index + 1}`,
      transaksi: transaksi,
      volume: volume,
      v_base: v_base,
    };
    
    if (comparisonData && comparisonData[index]) {
      chartItem.prev_transaksi = parseFloat(comparisonData[index].transaksi) || 0;
      chartItem.prev_volume = parseFloat(comparisonData[index].volume) || 0;
      chartItem.prev_v_base = parseFloat(comparisonData[index].v_base) || 0;
    }
    
    return chartItem;
  });

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <h3 className="text-lg font-semibold text-slate-800 mb-6">{title}</h3>
      
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="name" 
            angle={-45}
            textAnchor="end"
            height={60}
            fontSize={12}
          />
          <YAxis 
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
            formatter={(value, name) => [
              new Intl.NumberFormat('id-ID', {
                style: 'currency',
                currency: 'IDR',
                notation: value >= 1000000 ? 'compact' : 'standard'
              }).format(value),
              name
            ]}
          />
          <Legend />
          
          <Bar dataKey="transaksi" fill="#eab308" name="Transaksi" />
          <Bar dataKey="volume" fill="#22c55e" name="Volume" />
          <Bar dataKey="v_base" fill="#3b82f6" name="V-Base" />
          
          {comparisonData && (
            <>
              <Bar dataKey="prev_transaksi" fill="#fef3c7" name="Prev Transaksi" />
              <Bar dataKey="prev_volume" fill="#bbf7d0" name="Prev Volume" />
              <Bar dataKey="prev_v_base" fill="#bfdbfe" name="Prev V-Base" />
            </>
          )}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}