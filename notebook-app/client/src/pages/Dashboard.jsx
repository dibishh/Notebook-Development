import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Pin, Archive, Tag as TagIcon } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import Sidebar from '../components/Sidebar.jsx';
import Editor from '../components/Editor.jsx';
import { useNotes } from '../context/NoteContext.jsx';

export default function Dashboard() {
  const { notes, fetchNotes, activeNote, setActiveNote } = useNotes();
  const [query, setQuery] = useState('');
  const [activeFolder, setActiveFolder] = useState(null);
  const navigate = useNavigate();
  const { noteId } = useParams();

  useEffect(() => {
    fetchNotes({ folder: activeFolder || undefined, q: query || undefined, archived: false });
  }, [activeFolder, query, fetchNotes]);

  useEffect(() => {
    if (noteId) {
      const found = notes.find((n) => n._id === noteId);
      if (found) setActiveNote(found);
    }
  }, [noteId, notes, setActiveNote]);

  const sortedNotes = useMemo(
    () => [...notes].sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0)),
    [notes]
  );

  return (
    <div className="flex h-screen flex-col">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar query={query} setQuery={setQuery} activeFolder={activeFolder} setActiveFolder={setActiveFolder} />

        {/* Notes list panel */}
        <div className="flex w-72 shrink-0 flex-col overflow-y-auto border-r border-gray-200 dark:border-gray-800">
          {sortedNotes.length === 0 && (
            <p className="p-4 text-sm text-gray-400">No notes here yet. Create one to get started.</p>
          )}
          {sortedNotes.map((note) => (
            <button
              key={note._id}
              onClick={() => {
                setActiveNote(note);
                navigate(`/editor/${note._id}`);
              }}
              className={`flex flex-col items-start gap-1 border-b border-gray-100 px-4 py-3 text-left transition dark:border-gray-800 ${
                activeNote?._id === note._id ? 'bg-brand-50 dark:bg-brand-900/30' : 'hover:bg-gray-50 dark:hover:bg-gray-900'
              }`}
            >
              <div className="flex w-full items-center gap-1.5 text-sm font-medium">
                {note.isPinned && <Pin size={12} className="text-brand-500" />}
                <span className="truncate">{note.title || 'Untitled Note'}</span>
              </div>
              <p className="line-clamp-1 text-xs text-gray-400">{note.plainText || 'No content yet'}</p>
              {note.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {note.tags.slice(0, 3).map((t) => (
                    <span key={t} className="flex items-center gap-0.5 rounded bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-500 dark:bg-gray-800">
                      <TagIcon size={9} />
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </button>
          ))}
        </div>

        <Editor note={activeNote} />
      </div>
    </div>
  );
}
