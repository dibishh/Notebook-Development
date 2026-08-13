import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Lock, NotebookPen } from 'lucide-react';
import api from '../services/api.js';

export default function SharedNote() {
  const { shareToken } = useParams();
  const [note, setNote] = useState(null);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async (pwd) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post(`/notes/public/${shareToken}`, pwd ? { password: pwd } : {});
      if (data.passwordRequired) {
        setNeedsPassword(true);
      } else {
        setNote(data.note);
        setNeedsPassword(false);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        setNeedsPassword(true);
        setError('Incorrect password');
      } else {
        setError(err.response?.data?.message || 'This note is not available');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shareToken]);

  if (loading) return <div className="flex h-screen items-center justify-center text-gray-400">Loading...</div>;

  if (needsPassword) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load(password);
          }}
          className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900"
        >
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-600">
            <Lock size={16} /> Password protected note
          </div>
          {error && <p className="mb-2 text-xs text-red-500">{error}</p>}
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            className="mb-3 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none dark:border-gray-700 dark:bg-gray-800"
          />
          <button className="w-full rounded-lg bg-brand-600 py-2 text-sm font-medium text-white hover:bg-brand-700">
            Unlock
          </button>
        </form>
      </div>
    );
  }

  if (error && !note) {
    return <div className="flex h-screen items-center justify-center text-red-500">{error}</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <header className="flex h-14 items-center gap-2 border-b border-gray-200 bg-white px-4 font-semibold text-brand-600 dark:border-gray-800 dark:bg-gray-900">
        <NotebookPen size={20} /> Notebook — Shared Note
      </header>
      <div className="mx-auto max-w-2xl px-4 py-10">
        <h1 className="mb-4 text-2xl font-bold">{note.title}</h1>
        <div className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-gray-700 dark:text-gray-300">
          {typeof note.content === 'string' ? note.content : JSON.stringify(note.content, null, 2)}
        </div>
      </div>
    </div>
  );
}
