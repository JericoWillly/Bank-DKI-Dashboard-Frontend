// src/components/PerformanceMetricsCard.js

import React from 'react';
import { TrendingUp, TrendingDown, Minus, BarChart3, DollarSign } from 'lucide-react';

function PerformanceMetricsCard({ 
  title, 
  currentValue, 
  previousValue, 
  icon: Icon = BarChart3,
  color = 'orange',
  format = 'currency',
  showTrend = true 
}) {
  const calculateTrend = () => {
    if (!previousValue || previousValue === 0) {
      return { percentage: 0, direction: 'neutral' };
    }
    
    const percentage = ((currentValue - previousValue) / previousValue) * 100;
    const direction = percentage > 0 ? 'up' : percentage < 0 ? 'down' : 'neutral';
    
    return { percentage: Math.abs(percentage), direction };
  };

  const formatValue = (value) => {
    if (format === 'currency') {
      return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(value);
    }
    
    if (format === 'number') {
      return new Intl.NumberFormat('id-ID').format(value);
    }
    
    return value;
  };

  const trend = calculateTrend();
  
  const colorClasses = {
    orange: {
      bg: 'bg-orange-100',
      text: 'text-orange-600',
      border: 'border-orange-200'
    },
    blue: {
      bg: 'bg-blue-100',
      text: 'text-blue-600',
      border: 'border-blue-200'
    },
    green: {
      bg: 'bg-green-100',
      text: 'text-green-600',
      border: 'border-green-200'
    },
    yellow: {
      bg: 'bg-yellow-100',
      text: 'text-yellow-600',
      border: 'border-yellow-200'
    }
  };

  const trendColors = {
    up: 'text-green-600',
    down: 'text-red-600',
    neutral: 'text-slate-500'
  };

  const TrendIcon = trend.direction === 'up' ? TrendingUp : 
                   trend.direction === 'down' ? TrendingDown : Minus;

  return (
    <div className={`bg-white rounded-xl p-6 border shadow-sm hover:shadow-md transition-shadow duration-200 ${colorClasses[color].border}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="text-sm font-medium text-slate-600">{title}</h3>
          </div>
          
          <div className="space-y-2">
            <p className="text-2xl font-bold text-slate-800">
              {formatValue(currentValue)}
            </p>
            
            {showTrend && previousValue !== undefined && (
              <div className="flex items-center space-x-2">
                <div className={`flex items-center space-x-1 ${trendColors[trend.direction]}`}>
                  <TrendIcon className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    {trend.percentage.toFixed(1)}%
                  </span>
                </div>
                <span className="text-xs text-slate-500">vs last week</span>
              </div>
            )}
          </div>
        </div>
        
        <div className={`p-3 rounded-lg ${colorClasses[color].bg}`}>
          <Icon className={`w-6 h-6 ${colorClasses[color].text}`} />
        </div>
      </div>
    </div>
  );
}

function PerformanceComparisonCard({ currentWeek, previousWeek, title }) {
  const calculateMetrics = (data) => {
    if (!data || data.length === 0) {
      return {
        totalBiller: 0,
        totalTransaksi: 0,
        totalVSum: 0,
        totalVBase: 0,
        avgBiller: 0,
        avgTransaksi: 0,
        avgVSum: 0,
        avgVBase: 0
      };
    }

    const totals = data.reduce((acc, item) => ({
      biller: acc.biller + (item.biller || 0),
      transaksi: acc.transaksi + (item.transaksi || 0),
      v_sum: acc.v_sum + (item.v_sum || 0),
      v_base: acc.v_base + (item.v_base || 0)
    }), { biller: 0, transaksi: 0, v_sum: 0, v_base: 0 });

    return {
      totalBiller: totals.biller,
      totalTransaksi: totals.transaksi,
      totalVSum: totals.v_sum,
      totalVBase: totals.v_base,
      avgBiller: totals.biller / data.length,
      avgTransaksi: totals.transaksi / data.length,
      avgVSum: totals.v_sum / data.length,
      avgVBase: totals.v_base / data.length
    };
  };

  const currentMetrics = calculateMetrics(currentWeek);
  const previousMetrics = calculateMetrics(previousWeek);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <h3 className="text-lg font-semibold text-slate-800 mb-6">{title}</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <PerformanceMetricsCard
          title="Average Biller"
          currentValue={currentMetrics.avgBiller}
          previousValue={previousMetrics.avgBiller}
          icon={DollarSign}
          color="orange"
        />
        
        <PerformanceMetricsCard
          title="Average Transaksi"
          currentValue={currentMetrics.avgTransaksi}
          previousValue={previousMetrics.avgTransaksi}
          icon={BarChart3}
          color="blue"
        />
        
        <PerformanceMetricsCard
          title="Average V-Sum"
          currentValue={currentMetrics.avgVSum}
          previousValue={previousMetrics.avgVSum}
          icon={TrendingUp}
          color="green"
        />
        
        <PerformanceMetricsCard
          title="Average V-Base"
          currentValue={currentMetrics.avgVBase}
          previousValue={previousMetrics.avgVBase}
          icon={BarChart3}
          color="yellow"
        />
      </div>

      {/* Total Summary */}
      <div className="mt-6 pt-6 border-t border-slate-200">
        <h4 className="text-md font-medium text-slate-700 mb-4">Weekly Totals</h4>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="text-center p-3 bg-slate-50 rounded-lg">
            <p className="text-sm text-slate-600 mb-1">Total Biller</p>
            <p className="text-lg font-semibold text-slate-800">
              {new Intl.NumberFormat('id-ID', {
                style: 'currency',
                currency: 'IDR',
                minimumFractionDigits: 0
              }).format(currentMetrics.totalBiller)}
            </p>
          </div>
          
          <div className="text-center p-3 bg-slate-50 rounded-lg">
            <p className="text-sm text-slate-600 mb-1">Total Transaksi</p>
            <p className="text-lg font-semibold text-slate-800">
              {new Intl.NumberFormat('id-ID', {
                style: 'currency',
                currency: 'IDR',
                minimumFractionDigits: 0
              }).format(currentMetrics.totalTransaksi)}
            </p>
          </div>
          
          <div className="text-center p-3 bg-slate-50 rounded-lg">
            <p className="text-sm text-slate-600 mb-1">Total V-Sum</p>
            <p className="text-lg font-semibold text-slate-800">
              {new Intl.NumberFormat('id-ID', {
                style: 'currency',
                currency: 'IDR',
                minimumFractionDigits: 0
              }).format(currentMetrics.totalVSum)}
            </p>
          </div>
          
          <div className="text-center p-3 bg-slate-50 rounded-lg">
            <p className="text-sm text-slate-600 mb-1">Total V-Base</p>
            <p className="text-lg font-semibold text-slate-800">
              {new Intl.NumberFormat('id-ID', {
                style: 'currency',
                currency: 'IDR',
                minimumFractionDigits: 0
              }).format(currentMetrics.totalVBase)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export { PerformanceMetricsCard, PerformanceComparisonCard };