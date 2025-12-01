import React from 'react';

export default function LogTimeline({ logs }) {
  if (logs.length === 0) return <p className="text-slate-500 text-sm">Belum ada log aktivitas.</p>;

  return (
    <ul className="border-l-2 border-orange-400 pl-4 space-y-3">
      {logs.map((log, index) => (
        <li key={index} className="relative">
          <div className="absolute -left-2 top-0 w-3 h-3 bg-orange-500 rounded-full"></div>
          <div className="text-sm text-slate-800 font-medium">{log.message}</div>
          <div className="text-xs text-slate-500">{new Date(log.created_at).toLocaleString('id-ID')}</div>
        </li>
      ))}
    </ul>
  );
}
