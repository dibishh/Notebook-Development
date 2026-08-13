import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Folder, Plus, Search, Network, Sparkles, Archive, Pin } from 'lucide-react';
import { useNotes } from '../context/NoteContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Sidebar({ query, setQuery, activeFolder, setActiveFolder }) {
  const { folders, fetchFolders, createNote } = useNotes();
  const { isPremium } = useAuth();
  const [newFolderName, setNewFolderName] = useState('');
  const [showNewFolder, setShowNewFolder] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchFolders();
  }, [fetchFolders]);

  const handleCreateNote = async () => {
    const note = await createNote({ title: 'Untitled Note', folder: activeFolder || undefined });
    navigate(`/editor/${note._id}`);
  };

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    const api = (await import('../services/api.js')).default;
    await api.post('/folders', { name: newFolderName.trim() });
    setNewFolderName('');
    setShowNewFolder(false);
    fetchFolders();
  };

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-900">
      <button
        onClick={handleCreateNote}
        className="mb-3 flex items-center justify-center gap-2 rounded-lg bg-brand-600 py-2 text-sm font-medium text-white transition hover:bg-brand-700"
      >
        <Plus size={16} />
        New Note
      </button>

      <div className="relative mb-4">
        <Search size={15} className="absolute left-2.5 top-2.5 text-gray-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search notes..."
          className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-8 pr-2 text-sm outline-none focus:border-brand-400 dark:border-gray-700 dark:bg-gray-800"
        />
      </div>

      <nav className="mb-2 space-y-0.5 text-sm">
        <button
          onClick={() => setActiveFolder(null)}
          className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition ${
            !activeFolder ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300' : 'hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
        >
          <Pin size={14} /> All Notes
        </button>
        <button
          onClick={() => navigate('/graph')}
          disabled={!isPremium}
          className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-gray-800"
        >
          <Network size={14} /> Knowledge Graph {!isPremium && <Sparkles size={11} className="text-amber-500" />}
        </button>
      </nav>

      <div className="mt-2 flex items-center justify-between px-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
        Folders
        <button onClick={() => setShowNewFolder((s) => !s)} className="text-gray-400 hover:text-brand-600">
          <Plus size={13} />
        </button>
      </div>

      {showNewFolder && (
        <form onSubmit={handleCreateFolder} className="mt-1 px-1">
          <input
            autoFocus
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="Folder name"
            className="w-full rounded-md border border-gray-200 px-2 py-1 text-xs outline-none dark:border-gray-700 dark:bg-gray-800"
          />
        </form>
      )}

      <div className="mt-1 flex-1 space-y-0.5 overflow-y-auto text-sm">
        {folders.map((f) => (
          <button
            key={f._id}
            onClick={() => setActiveFolder(f._id)}
            className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition ${
              activeFolder === f._id ? 'bg-brand-50 dark:bg-brand-900/40' : 'hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            <Folder size={14} style={{ color: f.color }} />
            <span className="truncate">{f.name}</span>
          </button>
        ))}
      </div>

      {!isPremium && (
        <button
          onClick={() => navigate('/pricing')}
          className="mt-3 flex items-center justify-center gap-2 rounded-lg border border-amber-300 bg-amber-50 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300"
        >
          <Sparkles size={13} /> Upgrade to Premium
        </button>
      )}
    </aside>
  );
}
