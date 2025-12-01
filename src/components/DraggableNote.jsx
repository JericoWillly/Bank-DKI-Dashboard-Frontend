// src/components/DraggableNote.jsx

import React, { useState, useRef, useEffect } from 'react';
import { X, Edit3, Palette, Move, RotateCcw } from 'lucide-react';
import { NOTE_COLORS, getNoteBackgroundColor, validateNoteData } from '../types/notesTypes';

const DraggableNote = ({ note, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [editContent, setEditContent] = useState(note.content || '');
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [dragThreshold, setDragThreshold] = useState(false);
  
  const noteRef = useRef(null);
  const textareaRef = useRef(null);
  const resizeRef = useRef(null);
  const initialMousePos = useRef({ x: 0, y: 0 });

  // Auto-focus textarea when editing starts
  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, [isEditing]);

  // Handle mouse down for dragging
  const handleMouseDown = (e) => {
    if (isEditing || isResizing || showColorPicker) return;
    
    // Store initial mouse position
    initialMousePos.current = { x: e.clientX, y: e.clientY };
    
    const rect = noteRef.current.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    
    // Don't start dragging immediately - wait for threshold
    setDragThreshold(true);
    
    // Prevent text selection and default drag behavior
    e.preventDefault();
    e.stopPropagation();
    
    // Add temporary listeners for threshold detection
    const handleMouseMove = (moveEvent) => {
      const deltaX = Math.abs(moveEvent.clientX - initialMousePos.current.x);
      const deltaY = Math.abs(moveEvent.clientY - initialMousePos.current.y);
      
      // Start dragging only after moving 5 pixels (threshold)
      if (deltaX > 5 || deltaY > 5) {
        setIsDragging(true);
        setDragThreshold(false);
        document.body.style.cursor = 'grabbing';
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      }
    };
    
    const handleMouseUp = () => {
      setDragThreshold(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  // Handle color change
  const handleColorChange = async (colorObject) => {
    setShowColorPicker(false);
    
    try {
      // Make sure we're sending the hex color value, not the object
      const colorValue = typeof colorObject === 'string' ? colorObject : colorObject.value;
      
      const updatedNote = validateNoteData({
        ...note,
        color: colorValue,
      });
      
      await onUpdate(note.id, updatedNote);
    } catch (error) {
      console.error('Failed to update note color:', error);
    }
  };

  // Handle content save
  const handleSaveContent = async () => {
    try {
      const updatedNote = validateNoteData({
        ...note,
        content: editContent || 'Click to edit...',
      });
      
      await onUpdate(note.id, updatedNote);
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update note content:', error);
      // Revert content on error
      setEditContent(note.content || '');
      setIsEditing(false);
    }
  };

  // Handle keyboard shortcuts
  const handleKeyDown = (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
      handleSaveContent();
    } else if (e.key === 'Escape') {
      setEditContent(note.content || '');
      setIsEditing(false);
    }
  };

  // Handle delete
  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        await onDelete(note.id);
      } catch (error) {
        console.error('Failed to delete note:', error);
      }
    }
  };

  // Global mouse events
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isDragging && noteRef.current) {
        // Get scroll container
        const scrollContainer = noteRef.current.closest('.overflow-auto');
        const containerRect = scrollContainer ? scrollContainer.getBoundingClientRect() : { left: 0, top: 0 };
        
        // Calculate new position considering scroll
        const scrollLeft = scrollContainer ? scrollContainer.scrollLeft : 0;
        const scrollTop = scrollContainer ? scrollContainer.scrollTop : 0;
        
        const newX = Math.max(0, e.clientX - containerRect.left + scrollLeft - dragOffset.x);
        const newY = Math.max(0, e.clientY - containerRect.top + scrollTop - dragOffset.y);
        
        // Auto-scroll near edges
        if (scrollContainer) {
          const threshold = 50;
          const rect = scrollContainer.getBoundingClientRect();
          
          if (e.clientY < rect.top + threshold) {
            scrollContainer.scrollTop -= 10;
          } else if (e.clientY > rect.bottom - threshold) {
            scrollContainer.scrollTop += 10;
          }
          
          if (e.clientX < rect.left + threshold) {
            scrollContainer.scrollLeft -= 10;
          } else if (e.clientX > rect.right - threshold) {
            scrollContainer.scrollLeft += 10;
          }
        }
        
        // Use absolute positioning during drag
        noteRef.current.style.position = 'absolute';
        noteRef.current.style.left = `${newX}px`;
        noteRef.current.style.top = `${newY}px`;
        noteRef.current.style.zIndex = '1000';
      }
    };

    const handleMouseUp = async () => {
      document.body.style.cursor = '';
      
      if (isDragging && noteRef.current) {
        // Get final position
        const rect = noteRef.current.getBoundingClientRect();
        const scrollContainer = noteRef.current.closest('.overflow-auto');
        const containerRect = scrollContainer ? scrollContainer.getBoundingClientRect() : { left: 0, top: 0 };
        const scrollLeft = scrollContainer ? scrollContainer.scrollLeft : 0;
        const scrollTop = scrollContainer ? scrollContainer.scrollTop : 0;
        
        const finalX = Math.max(0, rect.left - containerRect.left + scrollLeft);
        const finalY = Math.max(0, rect.top - containerRect.top + scrollTop);
        
        const updatedNote = validateNoteData({
          ...note,
          x: Math.round(finalX),
          y: Math.round(finalY),
        });
        
        // Reset z-index
        noteRef.current.style.zIndex = '';
        
        try {
          await onUpdate(note.id, updatedNote);
        } catch (error) {
          console.error('Failed to update note position:', error);
        }
      }
      
      setIsDragging(false);
      setIsResizing(false);
      setDragThreshold(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove, { passive: false });
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.userSelect = 'none';
      document.body.style.pointerEvents = 'none';
      if (noteRef.current) noteRef.current.style.pointerEvents = 'auto';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.userSelect = '';
      document.body.style.pointerEvents = '';
      document.body.style.cursor = '';
    };
  }, [isDragging, isResizing, dragOffset, note, onUpdate]);

  // Get the background color using the helper function
  const backgroundColor = getNoteBackgroundColor(note.color);
  const borderColor = note.color;

  return (
    <div
      ref={noteRef}
      className={`absolute select-none shadow-lg rounded-lg border-2 transition-all duration-200 ${
        isDragging ? 'shadow-2xl scale-105 z-50' : 'hover:shadow-xl z-10'
      } ${dragThreshold ? 'cursor-grabbing' : ''}`}
      style={{
        left: note.x,
        top: note.y,
        width: note.width,
        height: note.height,
        backgroundColor,
        borderColor,
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between p-2 bg-white bg-opacity-50 rounded-t-md cursor-grab active:cursor-grabbing hover:bg-opacity-70 transition-all"
        onMouseDown={handleMouseDown}
        style={{ touchAction: 'none' }}
      >
        <div className="flex items-center space-x-1">
          <Move className="w-4 h-4 text-gray-500" />
          <span className="text-xs text-gray-600 font-medium">Note</span>
        </div>
        
        <div className="flex items-center space-x-1">
          {/* Color Picker Button */}
          <div className="relative">
            <button
              onClick={() => setShowColorPicker(!showColorPicker)}
              className="p-1 rounded hover:bg-white hover:bg-opacity-80 transition-colors"
              title="Change color"
            >
              <Palette className="w-4 h-4 text-gray-600" />
            </button>
            
            {/* Color Picker Dropdown */}
            {showColorPicker && (
              <div className="absolute top-6 right-0 bg-white rounded-lg shadow-xl border border-gray-200 p-2 z-50">
                <div className="grid grid-cols-4 gap-1">
                  {NOTE_COLORS.map((colorObj) => (
                    <button
                      key={colorObj.value} // Use the hex value as key
                      onClick={() => handleColorChange(colorObj)}
                      className={`w-6 h-6 rounded border-2 transition-all hover:scale-110 ${
                        note.color === colorObj.value 
                          ? 'border-gray-800 ring-2 ring-gray-400' 
                          : 'border-gray-300'
                      }`}
                      style={{ backgroundColor: colorObj.value }}
                      title={colorObj.name}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
          
          {/* Edit Button */}
          <button
            onClick={() => {
              setIsEditing(true);
              setEditContent(note.content || '');
            }}
            className="p-1 rounded hover:bg-white hover:bg-opacity-80 transition-colors"
            title="Edit note"
          >
            <Edit3 className="w-4 h-4 text-gray-600" />
          </button>
          
          {/* Delete Button */}
          <button
            onClick={handleDelete}
            className="p-1 rounded hover:bg-red-100 hover:text-red-600 transition-colors"
            title="Delete note"
          >
            <X className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="p-3 h-full">
        {isEditing ? (
          <div className="h-full flex flex-col">
            <textarea
              ref={textareaRef}
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 w-full resize-none border-none outline-none bg-transparent text-sm leading-relaxed"
              placeholder="Type your note..."
              style={{ minHeight: 'calc(100% - 40px)' }}
            />
            
            <div className="flex justify-end space-x-2 mt-2 pt-2 border-t border-gray-300">
              <button
                onClick={() => {
                  setEditContent(note.content || '');
                  setIsEditing(false);
                }}
                className="px-3 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveContent}
                className="px-3 py-1 text-xs bg-blue-500 hover:bg-blue-600 text-white rounded transition-colors"
              >
                Save
              </button>
            </div>
          </div>
        ) : (
          <div
            className="h-full text-sm leading-relaxed cursor-text overflow-auto"
            onClick={() => {
              setIsEditing(true);
              setEditContent(note.content || '');
            }}
            style={{ minHeight: 'calc(100% - 16px)' }}
          >
            {note.content || 'Click to edit...'}
          </div>
        )}
      </div>

      {/* Resize Handle */}
      <div
        ref={resizeRef}
        className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize bg-gray-400 hover:bg-gray-500 transition-colors"
        style={{
          clipPath: 'polygon(100% 0%, 0% 100%, 100% 100%)',
        }}
        onMouseDown={(e) => {
          setIsResizing(true);
          e.stopPropagation();
        }}
        title="Drag to resize"
      />
    </div>
  );
};

export default DraggableNote;