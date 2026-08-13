import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import api from '../services/api.js';

const NoteContext = createContext(null);

export function NoteProvider({ children }) {
  const [notes, setNotes] = useState([]);
  const [folders, setFolders] = useState([]);
  const [activeNote, setActiveNote] = useState(null);
  const [saveStatus, setSaveStatus] = useState('saved'); // 'saving' | 'saved' | 'offline' | 'error'
  const [loading, setLoading] = useState(false);
  const saveTimer = useRef(null);

  const fetchNotes = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const { data } = await api.get('/notes', { params });
      setNotes(data.notes);
      return data.notes;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchFolders = useCallback(async () => {
    const { data } = await api.get('/folders');
    setFolders(data.folders);
    return data.folders;
  }, []);

  const createNote = useCallback(async (payload = {}) => {
    const { data } = await api.post('/notes', payload);
    setNotes((prev) => [data.note, ...prev]);
    setActiveNote(data.note);
    return data.note;
  }, []);

  const deleteNote = useCallback(
    async (id) => {
      await api.delete(`/notes/${id}`);
      setNotes((prev) => prev.filter((n) => n._id !== id));
      if (activeNote?._id === id) setActiveNote(null);
    },
    [activeNote]
  );

  // Debounced auto-save: called on every keystroke, only hits the API 2s after the user pauses.
  const autoSaveNote = useCallback((id, updates) => {
    setSaveStatus('saving');
    if (saveTimer.current) clearTimeout(saveTimer.current);

    saveTimer.current = setTimeout(async () => {
      try {
        if (!navigator.onLine) {
          setSaveStatus('offline');
          return;
        }
        const { data } = await api.put(`/notes/${id}`, updates);
        setNotes((prev) => prev.map((n) => (n._id === id ? data.note : n)));
        setActiveNote((prev) => (prev?._id === id ? data.note : prev));
        setSaveStatus('saved');
      } catch {
        setSaveStatus('error');
      }
    }, 2000);
  }, []);

  return (
    <NoteContext.Provider
      value={{
        notes,
        folders,
        activeNote,
        saveStatus,
        loading,
        setActiveNote,
        fetchNotes,
        fetchFolders,
        createNote,
        deleteNote,
        autoSaveNote,
      }}
    >
      {children}
    </NoteContext.Provider>
  );
}

export const useNotes = () => {
  const ctx = useContext(NoteContext);
  if (!ctx) throw new Error('useNotes must be used within NoteProvider');
  return ctx;
};
