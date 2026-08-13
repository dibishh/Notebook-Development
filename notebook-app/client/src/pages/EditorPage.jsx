import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Sidebar from '../components/Sidebar.jsx';
import Editor from '../components/Editor.jsx';
import KnowledgeGraph from '../components/KnowledgeGraph.jsx';
import { useNotes } from '../context/NoteContext.jsx';

// Dedicated full route for /editor/:noteId — useful for deep-linking to a single note.
export function EditorPage() {
  const { noteId } = useParams();
  const { notes, activeNote, setActiveNote, fetchNotes } = useNotes();

  useEffect(() => {
    if (!notes.length) fetchNotes();
  }, [fetchNotes, notes.length]);

  useEffect(() => {
    const found = notes.find((n) => n._id === noteId);
    if (found) setActiveNote(found);
  }, [noteId, notes, setActiveNote]);

  return (
    <div className="flex h-screen flex-col">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Editor note={activeNote} />
      </div>
    </div>
  );
}

// Dedicated full route for /graph
export function GraphPage() {
  return (
    <div className="flex h-screen flex-col">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <KnowledgeGraph />
      </div>
    </div>
  );
}

export default EditorPage;
