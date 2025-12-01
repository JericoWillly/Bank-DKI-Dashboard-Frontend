import React from 'react';

export default function CommentList({ comments }) {
  if (comments.length === 0) return <p className="text-slate-500 text-sm">Belum ada komentar.</p>;

  return (
    <ul className="space-y-2">
      {comments.map((comment, i) => (
        <li key={i} className="bg-slate-50 border border-slate-200 p-3 rounded">
          <div className="text-sm font-medium">{comment.user?.name ?? 'User'}</div>
          <div className="text-sm text-slate-600">{comment.content}</div>
        </li>
      ))}
    </ul>
  );
}
