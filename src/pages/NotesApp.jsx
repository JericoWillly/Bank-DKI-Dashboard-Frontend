// src/components/NotesApp.jsx

import React, { useEffect } from 'react';
import { Plus, X, Edit3, Move } from 'lucide-react';
import { useNotes } from '../hooks/useNotes';
import DraggableNote from '../components/DraggableNote';
import Navbar from '../components/Navbar'; // Import your existing Navbar
import { NOTE_COLORS, createDefaultNoteData } from '../types/notesTypes';

const NotesApp = () => {
  const {
    notes,
    loading,
    error,
    clearError,
    loadNotes,
    createNote,
    updateNote,
    deleteNote,
    getNotesStats,
  } = useNotes();

  // Load notes on component mount
  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  // Handle create new note
  const handleCreateNewNote = async () => {
    try {
      // Create default note data with proper validation
      const newNoteData = createDefaultNoteData('Click to edit...');
      await createNote(newNoteData);
    } catch (err) {
      console.error('Failed to create note:', err);
      // Error is already handled in the hook
    }
  };

  // Get stats for display
  const stats = getNotesStats();

  if (loading && notes.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50">
        {/* Include Navbar even in loading state */}
        <Navbar />
        <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
            <p className="text-orange-600 font-medium">Loading your notes...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50 relative">
      {/* Navbar */}
      <Navbar />

      {/* Page Header with New Note Button */}
      <div className="flex items-center justify-between p-6 max-w-7xl mx-auto">
        <div className="flex items-center space-x-3">
          <div className="bg-white p-2 rounded-lg shadow-sm border border-orange-100">
            <Edit3 className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">My Notes</h1>
            <div className="flex items-center space-x-3 text-sm text-slate-500">
              <span>📝 {stats.totalNotes} notes</span>
              {stats.recentNotes > 0 && (
                <span className="text-green-600">🆕 {stats.recentNotes} recent</span>
              )}
              {stats.emptyNotes > 0 && (
                <span className="text-orange-600">📄 {stats.emptyNotes} empty</span>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          {loading && (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-orange-500"></div>
          )}

          <button
            onClick={handleCreateNewNote}
            disabled={loading}
            className="flex items-center space-x-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-2 rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Note</span>
          </button>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="fixed top-32 left-1/2 transform -translate-x-1/2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg shadow-lg z-50 max-w-md">
          <div className="flex items-center space-x-2">
            <div className="bg-red-100 p-1 rounded">
              <X className="w-4 h-4 text-red-600" />
            </div>
            <span className="flex-1 text-sm">{error}</span>
            <button
              onClick={clearError}
              className="ml-2 text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Notes Canvas */}
      <div 
        className="w-full relative overflow-auto" 
        style={{ 
          minHeight: 'calc(100vh - 140px)', 
          maxHeight: 'calc(100vh - 140px)',
          scrollBehavior: 'smooth'
        }}
      >
        {notes.length === 0 && !loading ? (
          <div className="flex items-center justify-center h-full py-20">
            <div className="text-center max-w-md mx-auto px-6">
              <div className="bg-white p-8 rounded-2xl w-24 h-24 mx-auto mb-6 flex items-center justify-center shadow-sm border border-orange-100">
                <Edit3 className="w-12 h-12 text-orange-500" />
              </div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2">No notes yet</h2>
              <p className="text-slate-600 mb-6 leading-relaxed">
                Create your first note to capture ideas, reminders, or anything that comes to mind. 
                You can move, resize, and customize each note to fit your workflow.
              </p>
              <button
                onClick={handleCreateNewNote}
                disabled={loading}
                className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-8 py-3 rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all duration-200 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Create Your First Note
              </button>
            </div>
          </div>
        ) : (
          <div 
            className="relative w-full p-4" 
            style={{ 
              minHeight: 'max(calc(100vh - 140px), 1200px)', 
              minWidth: '100%'
            }}
          >
            {notes.map((note) => (
              <DraggableNote
                key={note.id}
                note={note}
                onUpdate={updateNote}
                onDelete={deleteNote}
              />
            ))}
          </div>
        )}
      </div>

      {/* Instructions Panel */}
      <div className="fixed bottom-4 right-4 bg-white bg-opacity-95 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-orange-200 max-w-sm z-30">
        <h3 className="font-bold text-slate-800 mb-3 flex items-center">
          <Move className="w-4 h-4 text-orange-600 mr-2" />
          Quick Guide
        </h3>
        <ul className="text-sm text-slate-700 space-y-2">
          <li className="flex items-start">
            <div className="w-2 h-2 bg-orange-400 rounded-full mt-1.5 mr-2 flex-shrink-0"></div>
            <span>Drag the header area to move notes</span>
          </li>
          <li className="flex items-start">
            <div className="w-2 h-2 bg-orange-400 rounded-full mt-1.5 mr-2 flex-shrink-0"></div>
            <span>Click the edit icon or content to start typing</span>
          </li>
          <li className="flex items-start">
            <div className="w-2 h-2 bg-orange-400 rounded-full mt-1.5 mr-2 flex-shrink-0"></div>
            <span>Use the palette icon to change colors</span>
          </li>
          <li className="flex items-start">
            <div className="w-2 h-2 bg-orange-400 rounded-full mt-1.5 mr-2 flex-shrink-0"></div>
            <span>Drag bottom-right corner to resize</span>
          </li>
          <li className="flex items-start">
            <div className="w-2 h-2 bg-orange-400 rounded-full mt-1.5 mr-2 flex-shrink-0"></div>
            <span>Ctrl+Enter to save, Escape to cancel</span>
          </li>
        </ul>
      </div>

      {/* Floating Action Button (Mobile alternative) */}
      <div className="sm:hidden fixed bottom-20 right-4 z-40">
        <button
          onClick={handleCreateNewNote}
          disabled={loading}
          className="w-14 h-14 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center disabled:opacity-50"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default NotesApp;