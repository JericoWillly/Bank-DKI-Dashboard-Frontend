import React from 'react';
import { Download } from 'lucide-react';

export default function AttachmentList({ attachments }) {
  if (attachments.length === 0) return <p className="text-slate-500 text-sm">Tidak ada file.</p>;

  return (
    <ul className="space-y-2">
      {attachments.map((file, i) => (
        <li key={i} className="flex items-center justify-between border border-slate-200 bg-slate-50 px-4 py-2 rounded">
          <span className="text-sm">{file.filename}</span>
          <a
            href={file.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-orange-600 hover:underline flex items-center"
          >
            <Download className="w-4 h-4 mr-1" /> Unduh
          </a>
        </li>
      ))}
    </ul>
  );
}
