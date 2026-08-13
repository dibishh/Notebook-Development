import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  ListChecks,
  Wand2,
  Layers,
  Share2,
  Trash2,
  Loader2,
  Check,
  CloudOff,
} from 'lucide-react';
import { useNotes } from '../context/NoteContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { summarizeNote, getActionItems, enhanceNote, generateFlashcards } from '../services/aiService.js';
import api from '../services/api.js';

const SaveIndicator = ({ status }) => {
  const map = {
    saving: { icon: <Loader2 size={13} className="animate-spin" />, text: 'Saving...', color: 'text-gray-400' },
    saved: { icon: <Check size={13} />, text: 'Saved', color: 'text-emerald-500' },
    offline: { icon: <CloudOff size={13} />, text: 'Offline', color: 'text-amber-500' },
    error: { icon: <CloudOff size={13} />, text: 'Save failed', color: 'text-red-500' },
  };
  const s = map[status] || map.saved;
  return (
    <span className={`flex items-center gap-1 text-xs ${s.color}`}>
      {s.icon} {s.text}
    </span>
  );
};

export default function Editor({ note }) {
  const { autoSaveNote, saveStatus, deleteNote } = useNotes();
  const { isPremium } = useAuth();
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [tags, setTags] = useState((note?.tags || []).join(', '));
  const [aiLoading, setAiLoading] = useState(null);
  const [aiOutput, setAiOutput] = useState(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    setTitle(note?.title || '');
    setContent(note?.content || '');
    setTags((note?.tags || []).join(', '));
    setAiOutput(null);
  }, [note?._id]);

  const handleChange = (field, value) => {
    if (field === 'title') setTitle(value);
    if (field === 'content') setContent(value);
    if (field === 'tags') setTags(value);

    autoSaveNote(note._id, {
      title: field === 'title' ? value : title,
      content: field === 'content' ? value : content,
      tags: (field === 'tags' ? value : tags).split(',').map((t) => t.trim()).filter(Boolean),
    });
  };

  const runAI = async (action) => {
    if (!isPremium) return;
    setAiLoading(action);
    setAiOutput(null);
    try {
      let result;
      if (action === 'summarize') result = await summarizeNote(content);
      if (action === 'action-items') result = await getActionItems(content);
      if (action === 'enhance') result = await enhanceNote(content, 'grammar');
      if (action === 'flashcards') {
        const cards = await generateFlashcards(content);
        result = cards.map((c) => `Q: ${c.question}\nA: ${c.answer}`).join('\n\n');
      }
      setAiOutput(result);
    } catch (err) {
      setAiOutput('AI request failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setAiLoading(null);
    }
  };

  const handleShare = async () => {
    const { data } = await api.post(`/notes/${note._id}/share`, { isPublic: !note.isPublic });
    alert(data.isPublic ? `Shared! Link: ${data.shareUrl}` : 'Note is now private.');
  };

  if (!note) {
    return (
      <div className="flex flex-1 items-center justify-center text-gray-400">
        Select or create a note to start writing.
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-3 dark:border-gray-800">
        <input
          value={title}
          onChange={(e) => handleChange('title', e.target.value)}
          placeholder="Untitled Note"
          className="w-full bg-transparent text-xl font-semibold outline-none placeholder:text-gray-300"
        />
        <div className="flex items-center gap-3">
          <SaveIndicator status={saveStatus} />
          <button onClick={handleShare} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800" title="Share">
            <Share2 size={16} />
          </button>
          <button
            onClick={() => deleteNote(note._id)}
            className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950"
            title="Delete"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <input
        value={tags}
        onChange={(e) => handleChange('tags', e.target.value)}
        placeholder="tags, comma, separated"
        className="border-b border-gray-100 bg-transparent px-6 py-2 text-xs text-gray-500 outline-none dark:border-gray-800"
      />

      <div className="flex flex-1 overflow-hidden">
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => handleChange('content', e.target.value)}
          placeholder="Start writing... use [[Note Title]] to link other notes, and ```code``` for code blocks."
          className="flex-1 resize-none bg-transparent p-6 font-mono text-sm leading-relaxed outline-none"
        />

        {/* AI floating toolbar */}
        <div className="flex w-56 shrink-0 flex-col gap-2 border-l border-gray-200 p-3 dark:border-gray-800">
          <div className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase text-gray-400">
            <Sparkles size={12} /> AI Assistant
          </div>
          {[
            { key: 'summarize', label: 'Summarize', icon: <Layers size={14} /> },
            { key: 'action-items', label: 'Action Items', icon: <ListChecks size={14} /> },
            { key: 'enhance', label: 'Fix Grammar', icon: <Wand2 size={14} /> },
            { key: 'flashcards', label: 'Flashcards', icon: <Sparkles size={14} /> },
          ].map((btn) => (
            <button
              key={btn.key}
              onClick={() => runAI(btn.key)}
              disabled={!isPremium || aiLoading}
              className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium transition hover:border-brand-400 hover:text-brand-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700"
            >
              {aiLoading === btn.key ? <Loader2 size={14} className="animate-spin" /> : btn.icon}
              {btn.label}
            </button>
          ))}

          {!isPremium && (
            <p className="mt-2 text-xs text-gray-400">AI tools are a Premium feature.</p>
          )}

          {aiOutput && (
            <div className="mt-3 max-h-80 overflow-y-auto whitespace-pre-wrap rounded-lg bg-gray-50 p-3 text-xs dark:bg-gray-800">
              {aiOutput}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
