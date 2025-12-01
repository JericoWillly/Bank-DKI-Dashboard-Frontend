// src/types/notesTypes.js

/**
 * @typedef {Object} Note
 * @property {number} [id] - Unique identifier for the note
 * @property {string} content - The text content of the note
 * @property {string} color - Hex color code for the note background
 * @property {number} x - X position on canvas
 * @property {number} y - Y position on canvas
 * @property {number} width - Width of the note
 * @property {number} height - Height of the note
 * @property {string} [createdAt] - ISO date string of creation
 * @property {string} [updatedAt] - ISO date string of last update
 */

/**
 * @typedef {Object} CreateNoteDto
 * @property {string} content - The text content of the note
 * @property {string} [color] - Hex color code (default: '#fef3c7')
 * @property {number} [x] - X position (default: 50)
 * @property {number} [y] - Y position (default: 50)
 * @property {number} [width] - Width (default: 200)
 * @property {number} [height] - Height (default: 200)
 */

/**
 * @typedef {Object} UpdateNoteDto
 * @property {string} [content] - The text content of the note
 * @property {string} [color] - Hex color code
 * @property {number} [x] - X position
 * @property {number} [y] - Y position
 * @property {number} [width] - Width
 * @property {number} [height] - Height
 */

/**
 * @typedef {Object} ApiResponse
 * @template T
 * @property {boolean} success - Whether the request was successful
 * @property {T} data - The response data
 * @property {string} [message] - Optional message
 * @property {number} [count] - Optional count for list responses
 */

/**
 * @typedef {Object} NotesStats
 * @property {number} totalNotes - Total number of notes
 * @property {Object.<string, number>} colorCounts - Count of notes per color
 * @property {number} averageLength - Average content length
 * @property {number} emptyNotes - Number of notes with empty content
 * @property {number} recentNotes - Number of notes updated in last 24 hours
 */

/**
 * @typedef {Object} NotePosition
 * @property {number} x - X coordinate
 * @property {number} y - Y coordinate
 */

/**
 * @typedef {Object} NoteDimensions
 * @property {number} width - Width in pixels
 * @property {number} height - Height in pixels
 */

// Note color constants - Updated with better structure
export const NOTE_COLORS = [
  { name: 'Yellow', value: '#fef3c7', bg: '#fffbeb' },
  { name: 'Blue', value: '#bfdbfe', bg: '#eff6ff' },
  { name: 'Green', value: '#bbf7d0', bg: '#f0fdf4' },
  { name: 'Pink', value: '#fce7f3', bg: '#fdf2f8' },
  { name: 'Purple', value: '#e9d5ff', bg: '#faf5ff' },
  { name: 'Orange', value: '#fed7aa', bg: '#fff7ed' },
  { name: 'Red', value: '#fecaca', bg: '#fef2f2' },
  { name: 'Gray', value: '#e5e7eb', bg: '#f9fafb' },
];

// Legacy color array for backward compatibility
export const LEGACY_NOTE_COLORS = [
  '#fef3c7', // Light yellow
  '#fed7aa', // Light orange
  '#fecaca', // Light red
  '#d1fae5', // Light green
  '#dbeafe', // Light blue
  '#e9d5ff', // Light purple
  '#f3e8ff', // Light lavender
  '#ffffff', // White
];

// Default note configuration
export const DEFAULT_NOTE_CONFIG = {
  width: 200,
  height: 200,
  color: '#fef3c7',
  content: '',
  x: 50,
  y: 50,
};

// Note constraints
export const NOTE_CONSTRAINTS = {
  minWidth: 150,
  minHeight: 100,
  maxWidth: 800,
  maxHeight: 600,
  minX: 0,
  minY: 0,
};

// Color name mapping for UI display (legacy)
export const COLOR_NAMES = {
  '#fef3c7': 'Light Yellow',
  '#fed7aa': 'Light Orange',
  '#fecaca': 'Light Red',
  '#d1fae5': 'Light Green',
  '#dbeafe': 'Light Blue',
  '#e9d5ff': 'Light Purple',
  '#f3e8ff': 'Light Lavender',
  '#ffffff': 'White',
};

// Note action types for logging/history
export const NOTE_ACTIONS = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  MOVE: 'move',
  RESIZE: 'resize',
  COLOR_CHANGE: 'color_change',
  CONTENT_CHANGE: 'content_change',
};

// Generate random position for new notes
export const generateRandomPosition = (canvasWidth = 1200, canvasHeight = 800) => {
  // Use window dimensions if available, otherwise use provided defaults
  // Account for navbar + secondary header (approx 140px)
  const navbarHeight = 140;
  const maxX = typeof window !== 'undefined' ? Math.max(300, window.innerWidth - 300) : canvasWidth - 300;
  const maxY = typeof window !== 'undefined' ? Math.max(300, window.innerHeight - navbarHeight - 300) : canvasHeight - 300;
  const margin = 50;
  
  return {
    x: Math.floor(Math.random() * (maxX - margin * 2)) + margin,
    y: Math.floor(Math.random() * (maxY - margin * 2)) + margin,
  };
};

// Generate default note data
export const createDefaultNoteData = (content = 'Click to edit...', customOptions = {}) => {
  const position = generateRandomPosition();
  
  return {
    content: content || 'Click to edit...', // Ensure content is never empty
    color: NOTE_COLORS[0].value, // Default to yellow
    x: position.x,
    y: position.y,
    width: 200,
    height: 200,
    ...customOptions,
  };
};

// Validate note position and dimensions
export const validateNoteData = (noteData) => {
  const validated = { ...noteData };
  
  // Ensure all numeric values are integers
  if (validated.x !== undefined) {
    validated.x = Math.floor(Math.max(0, validated.x));
  }
  if (validated.y !== undefined) {
    validated.y = Math.floor(Math.max(0, validated.y));
  }
  if (validated.width !== undefined) {
    validated.width = Math.floor(Math.max(100, validated.width));
  }
  if (validated.height !== undefined) {
    validated.height = Math.floor(Math.max(100, validated.height));
  }
  
  // Ensure content is not empty
  if (validated.content !== undefined && (!validated.content || validated.content.trim() === '')) {
    validated.content = 'Click to edit...';
  }
  
  return validated;
};

// Get background color for note
export const getNoteBackgroundColor = (color) => {
  const colorConfig = NOTE_COLORS.find(c => c.value === color);
  return colorConfig ? colorConfig.bg : '#fffbeb';
};

// Check if color is valid
export const isValidNoteColor = (color) => {
  return NOTE_COLORS.some(c => c.value === color);
};

// Legacy validation function (keeping for backward compatibility)
export const validateNote = (note) => {
  const errors = [];
  
  if (!note.content && typeof note.content !== 'string') {
    errors.push('Content is required and must be a string');
  }
  
  if (note.color && !/^#[0-9A-F]{6}$/i.test(note.color)) {
    errors.push('Color must be a valid hex color code');
  }
  
  if (typeof note.x !== 'undefined' && (typeof note.x !== 'number' || note.x < NOTE_CONSTRAINTS.minX)) {
    errors.push(`X position must be a number >= ${NOTE_CONSTRAINTS.minX}`);
  }
  
  if (typeof note.y !== 'undefined' && (typeof note.y !== 'number' || note.y < NOTE_CONSTRAINTS.minY)) {
    errors.push(`Y position must be a number >= ${NOTE_CONSTRAINTS.minY}`);
  }
  
  if (typeof note.width !== 'undefined' && (typeof note.width !== 'number' || note.width < NOTE_CONSTRAINTS.minWidth || note.width > NOTE_CONSTRAINTS.maxWidth)) {
    errors.push(`Width must be between ${NOTE_CONSTRAINTS.minWidth} and ${NOTE_CONSTRAINTS.maxWidth}`);
  }
  
  if (typeof note.height !== 'undefined' && (typeof note.height !== 'number' || note.height < NOTE_CONSTRAINTS.minHeight || note.height > NOTE_CONSTRAINTS.maxHeight)) {
    errors.push(`Height must be between ${NOTE_CONSTRAINTS.minHeight} and ${NOTE_CONSTRAINTS.maxHeight}`);
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Utility functions
export const isNoteOverlapping = (note1, note2, threshold = 20) => {
  return (
    note1.x < note2.x + note2.width + threshold &&
    note1.x + note1.width + threshold > note2.x &&
    note1.y < note2.y + note2.height + threshold &&
    note1.y + note1.height + threshold > note2.y
  );
};

export const findNonOverlappingPosition = (notes, newNote) => {
  let position = generateRandomPosition();
  let attempts = 0;
  const maxAttempts = 50;
  
  while (attempts < maxAttempts) {
    const testNote = { ...newNote, ...position };
    const hasOverlap = notes.some(existingNote => 
      isNoteOverlapping(testNote, existingNote)
    );
    
    if (!hasOverlap) {
      return position;
    }
    
    position = generateRandomPosition();
    attempts++;
  }
  
  // If no non-overlapping position found, return with small random offset
  return {
    x: position.x + Math.random() * 100,
    y: position.y + Math.random() * 100,
  };
};