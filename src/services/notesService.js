// src/services/notesService.js

import { validateNoteData } from '../types/notesTypes';

const API_BASE_URL = 'http://localhost:3000';

class NotesApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    // Get token from localStorage (following your auth pattern)
    const token = localStorage.getItem('token');

    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);

      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        
        try {
          const errorData = await response.json();
          // Handle both single message string and array of messages
          if (Array.isArray(errorData.message)) {
            errorMessage = errorData.message.join(', ');
          } else {
            errorMessage = errorData.message || errorData.error || errorMessage;
          }
        } catch {
          errorMessage = response.statusText || errorMessage;
        }
        
        throw new Error(errorMessage);
      }

      // Handle 204 No Content responses
      if (response.status === 204 || response.headers.get('content-length') === '0') {
        return null;
      }

      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      }
      
      return response;
    } catch (error) {
      console.error('Notes API Request Error:', error);
      throw error;
    }
  }

  async getAllNotes() {
    const response = await this.request('/api/notes');
    return response.data;
  }

  async getNoteById(id) {
    const response = await this.request(`/api/notes/${id}`);
    return response.data;
  }

  async createNote(noteData) {
    // Validate and clean data before sending
    const validatedData = validateNoteData(noteData);
    
    const response = await this.request('/api/notes', {
      method: 'POST',
      body: JSON.stringify(validatedData),
    });
    return response.data;
  }

  async updateNote(id, noteData) {
    // Validate and clean data before sending (but allow partial updates)
    const cleanedData = {};
    
    Object.keys(noteData).forEach(key => {
      if (noteData[key] !== undefined) {
        cleanedData[key] = noteData[key];
      }
    });
    
    // Apply validation to the cleaned data
    const validatedData = validateNoteData(cleanedData);
    
    const response = await this.request(`/api/notes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(validatedData),
    });
    return response.data;
  }

  async deleteNote(id) {
    await this.request(`/api/notes/${id}`, { method: 'DELETE' });
  }

  async bulkUpdateNotes(notes) {
    // Validate each note in the bulk update
    const validatedNotes = notes.map(note => validateNoteData(note));
    
    const response = await this.request('/api/notes/bulk-update', {
      method: 'PUT',
      body: JSON.stringify(validatedNotes),
    });
    return response.data;
  }
}

// Create and export service instance
export const notesService = new NotesApiService();

// Export individual service methods for easier use
export const notesApi = {
  // Get all notes
  getAllNotes: () => notesService.getAllNotes(),
  
  // Get note by ID
  getNoteById: (id) => notesService.getNoteById(id),
  
  // Create new note
  createNote: (noteData) => notesService.createNote(noteData),
  
  // Update existing note
  updateNote: (id, noteData) => notesService.updateNote(id, noteData),
  
  // Delete note
  deleteNote: (id) => notesService.deleteNote(id),
  
  // Bulk update notes
  bulkUpdateNotes: (notes) => notesService.bulkUpdateNotes(notes),
  
  // Helper method to create note with default values
  createNoteWithDefaults: (content = 'Click to edit...', customOptions = {}) => {
    const defaultNote = {
      content: content || 'Click to edit...', // Ensure content is never empty
      color: '#fef3c7',
      x: Math.floor(Math.random() * 300 + 50), // Ensure integer
      y: Math.floor(Math.random() * 200 + 50), // Ensure integer
      width: 200,
      height: 200,
      ...customOptions,
    };
    
    // Make sure custom options are also validated
    Object.keys(customOptions).forEach(key => {
      if (['x', 'y', 'width', 'height'].includes(key) && customOptions[key] !== undefined) {
        defaultNote[key] = Math.floor(customOptions[key]);
      }
    });
    
    return notesService.createNote(defaultNote);
  },
  
  // Helper method to validate hex color
  isValidHexColor: (color) => {
    return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color);
  },
};

export default notesService;