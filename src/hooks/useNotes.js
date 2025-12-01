// src/hooks/useNotes.js

import { useState, useCallback, useEffect } from 'react';
import { notesApi } from '../services/notesService';

export const useNotes = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Clear error function
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Load all notes
  const loadNotes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const fetchedNotes = await notesApi.getAllNotes();
      setNotes(fetchedNotes || []); // Ensure we always have an array
    } catch (err) {
      setError(err.message || 'Failed to load notes');
      console.error('Error loading notes:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Create new note
  const createNote = useCallback(async (noteData) => {
    try {
      setError(null);
      const newNote = await notesApi.createNote(noteData);
      setNotes(prev => [...prev, newNote]);
      return newNote;
    } catch (err) {
      const errorMessage = err.message || 'Failed to create note';
      setError(errorMessage);
      console.error('Error creating note:', err);
      throw err;
    }
  }, []);

  // Create note with default values - REMOVED since we'll use createNote directly
  // This avoids the issue with createNoteWithDefaults

  // Update existing note
  const updateNote = useCallback(async (id, updates) => {
    try {
      setError(null);
      const updatedNote = await notesApi.updateNote(id, updates);
      setNotes(prev => prev.map(note => note.id === id ? updatedNote : note));
      return updatedNote;
    } catch (err) {
      const errorMessage = err.message || 'Failed to update note';
      setError(errorMessage);
      console.error('Error updating note:', err);
      throw err;
    }
  }, []);

  // Delete note
  const deleteNote = useCallback(async (id) => {
    try {
      setError(null);
      await notesApi.deleteNote(id);
      setNotes(prev => prev.filter(note => note.id !== id));
    } catch (err) {
      const errorMessage = err.message || 'Failed to delete note';
      setError(errorMessage);
      console.error('Error deleting note:', err);
      throw err;
    }
  }, []);

  // Bulk update notes
  const bulkUpdateNotes = useCallback(async (notesToUpdate) => {
    try {
      setError(null);
      const updatedNotes = await notesApi.bulkUpdateNotes(notesToUpdate);
      
      // Update notes in state
      setNotes(prev => {
        const updatedNotesMap = new Map(updatedNotes.map(note => [note.id, note]));
        return prev.map(note => 
          updatedNotesMap.has(note.id) ? updatedNotesMap.get(note.id) : note
        );
      });
      
      return updatedNotes;
    } catch (err) {
      const errorMessage = err.message || 'Failed to bulk update notes';
      setError(errorMessage);
      console.error('Error bulk updating notes:', err);
      throw err;
    }
  }, []);

  // Get note by ID from current state
  const getNoteById = useCallback((id) => {
    return notes.find(note => note.id === id) || null;
  }, [notes]);

  // Filter notes by color
  const getNotesByColor = useCallback((color) => {
    return notes.filter(note => note.color === color);
  }, [notes]);

  // Search notes by content
  const searchNotes = useCallback((searchTerm) => {
    if (!searchTerm || !searchTerm.trim()) return notes;
    
    const lowercaseSearch = searchTerm.toLowerCase();
    return notes.filter(note => 
      note.content && note.content.toLowerCase().includes(lowercaseSearch)
    );
  }, [notes]);

  // Get notes statistics
  const getNotesStats = useCallback(() => {
    const totalNotes = notes.length;
    const colorCounts = notes.reduce((acc, note) => {
      acc[note.color] = (acc[note.color] || 0) + 1;
      return acc;
    }, {});
    
    const averageLength = notes.length > 0 
      ? Math.round(notes.reduce((sum, note) => sum + (note.content ? note.content.length : 0), 0) / notes.length)
      : 0;

    return {
      totalNotes,
      colorCounts,
      averageLength,
      emptyNotes: notes.filter(note => !note.content || !note.content.trim()).length,
      recentNotes: notes.filter(note => {
        const noteDate = new Date(note.updatedAt || note.createdAt);
        const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        return noteDate > dayAgo;
      }).length,
    };
  }, [notes]);

  return {
    // State
    notes,
    loading,
    error,
    
    // Actions
    loadNotes,
    createNote,
    updateNote,
    deleteNote,
    bulkUpdateNotes,
    clearError,
    
    // Utilities
    getNoteById,
    getNotesByColor,
    searchNotes,
    getNotesStats,
  };
};

// Hook for a single note management
export const useNote = (initialId = null) => {
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadNote = useCallback(async (id) => {
    if (!id) return;
    
    try {
      setLoading(true);
      setError(null);
      const fetchedNote = await notesApi.getNoteById(id);
      setNote(fetchedNote);
    } catch (err) {
      const errorMessage = err.message || 'Failed to load note';
      setError(errorMessage);
      console.error('Error loading note:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateNote = useCallback(async (id, updates) => {
    try {
      setError(null);
      const updatedNote = await notesApi.updateNote(id, updates);
      setNote(updatedNote);
      return updatedNote;
    } catch (err) {
      const errorMessage = err.message || 'Failed to update note';
      setError(errorMessage);
      console.error('Error updating note:', err);
      throw err;
    }
  }, []);

  useEffect(() => {
    if (initialId) {
      loadNote(initialId);
    }
  }, [initialId, loadNote]);

  return {
    note,
    loading,
    error,
    loadNote,
    updateNote,
    clearError: () => setError(null),
  };
};