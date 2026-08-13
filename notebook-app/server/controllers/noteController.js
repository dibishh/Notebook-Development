import asyncHandler from 'express-async-handler';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import Note from '../models/Note.js';
import { AppError } from '../middleware/errorHandler.js';

// Strip HTML/markdown-ish syntax to build a plain-text search/AI copy.
// Content may arrive as an HTML string or a block-JSON object; both are
// flattened into readable text.
const flattenToPlainText = (content) => {
  if (typeof content === 'string') {
    return content
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  if (content && typeof content === 'object') {
    try {
      return JSON.stringify(content)
        .replace(/[{}"[\],:]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    } catch {
      return '';
    }
  }
  return '';
};

// Resolve [[Title]] backlink syntax to actual Note ObjectIds for this user.
const resolveBacklinks = async (userId, titles) => {
  if (!titles.length) return [];
  const notes = await Note.find({
    user: userId,
    title: { $in: titles.map((t) => new RegExp(`^${t.trim()}$`, 'i')) },
  }).select('_id');
  return notes.map((n) => n._id);
};

// @desc    Create a note
// @route   POST /api/notes
// @access  Private (rate-limited by enforceNoteLimit middleware)
export const createNote = asyncHandler(async (req, res) => {
  const { title, content, folder, tags } = req.body;
  const plainText = flattenToPlainText(content);
  const backlinkTitles = [...plainText.matchAll(/\[\[([^\]]+)\]\]/g)].map((m) => m[1]);
  const linkedNotes = await resolveBacklinks(req.user._id, backlinkTitles);

  const note = await Note.create({
    title: title?.trim() || 'Untitled Note',
    content: content ?? '',
    plainText,
    user: req.user._id,
    folder: folder || null,
    tags: tags || [],
    linkedNotes,
  });

  res.status(201).json({ success: true, note });
});

// @desc    Get all notes for the user (filterable + paginated)
// @route   GET /api/notes?folder=&tag=&archived=&page=&limit=&q=
// @access  Private
export const getNotes = asyncHandler(async (req, res) => {
  const { folder, tag, archived, page = 1, limit = 20, q } = req.query;

  const filter = { user: req.user._id };
  if (folder) filter.folder = folder;
  if (tag) filter.tags = tag.toLowerCase();
  filter.isArchived = archived === 'true';

  if (q) {
    filter.$text = { $search: q };
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [notes, total] = await Promise.all([
    Note.find(filter)
      .sort(q ? { score: { $meta: 'textScore' } } : { isPinned: -1, updatedAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('folder', 'name color'),
    Note.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    notes,
    pagination: {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    },
  });
});

// @desc    Get a single note by id (owner only)
// @route   GET /api/notes/:id
// @access  Private
export const getNoteById = asyncHandler(async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, user: req.user._id }).populate(
    'folder',
    'name color'
  );
  if (!note) throw new AppError('Note not found', 404);
  res.status(200).json({ success: true, note });
});

// @desc    Update a note
// @route   PUT /api/notes/:id
// @access  Private
export const updateNote = asyncHandler(async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, user: req.user._id });
  if (!note) throw new AppError('Note not found', 404);

  const { title, content, folder, tags, isArchived, isPinned } = req.body;

  if (title !== undefined) note.title = title.trim() || 'Untitled Note';
  if (content !== undefined) {
    note.content = content;
    note.plainText = flattenToPlainText(content);
    const backlinkTitles = [...note.plainText.matchAll(/\[\[([^\]]+)\]\]/g)].map((m) => m[1]);
    note.linkedNotes = await resolveBacklinks(req.user._id, backlinkTitles);
  }
  if (folder !== undefined) note.folder = folder || null;
  if (tags !== undefined) note.tags = tags;
  if (isArchived !== undefined) note.isArchived = isArchived;
  if (isPinned !== undefined) note.isPinned = isPinned;

  await note.save();
  res.status(200).json({ success: true, note });
});

// @desc    Delete a note
// @route   DELETE /api/notes/:id
// @access  Private
export const deleteNote = asyncHandler(async (req, res) => {
  const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!note) throw new AppError('Note not found', 404);

  // Remove any dangling references from other notes' linkedNotes arrays
  await Note.updateMany({ user: req.user._id }, { $pull: { linkedNotes: note._id } });

  res.status(200).json({ success: true, message: 'Note deleted' });
});

// @desc    Get knowledge graph nodes/links for the user's notes (Premium)
// @route   GET /api/notes/graph
// @access  Private/Premium
export const getKnowledgeGraph = asyncHandler(async (req, res) => {
  const notes = await Note.find({ user: req.user._id, isArchived: false }).select(
    'title tags linkedNotes'
  );

  const nodes = notes.map((n) => ({
    id: n._id.toString(),
    label: n.title,
    tags: n.tags,
  }));

  const links = [];
  notes.forEach((n) => {
    n.linkedNotes.forEach((targetId) => {
      links.push({ source: n._id.toString(), target: targetId.toString() });
    });
  });

  res.status(200).json({ success: true, nodes, links });
});

// @desc    Toggle public sharing for a note, optionally with a password
// @route   POST /api/notes/:id/share
// @access  Private
export const toggleShare = asyncHandler(async (req, res) => {
  const { isPublic, password } = req.body;
  const note = await Note.findOne({ _id: req.params.id, user: req.user._id }).select(
    '+sharePasswordHash'
  );
  if (!note) throw new AppError('Note not found', 404);

  note.isPublic = !!isPublic;

  if (note.isPublic) {
    note.ensureShareToken();
    if (password) {
      const salt = await bcrypt.genSalt(10);
      note.sharePasswordHash = await bcrypt.hash(password, salt);
    } else {
      note.sharePasswordHash = null;
    }
  } else {
    note.shareToken = null;
    note.sharePasswordHash = null;
  }

  await note.save();
  res.status(200).json({
    success: true,
    isPublic: note.isPublic,
    shareToken: note.shareToken,
    shareUrl: note.shareToken ? `${process.env.CLIENT_URL}/shared/${note.shareToken}` : null,
  });
});

// @desc    Access a publicly shared note by token (optionally password protected)
// @route   POST /api/notes/public/:shareToken
// @access  Public
export const getPublicNote = asyncHandler(async (req, res) => {
  const { password } = req.body || {};
  const note = await Note.findOne({
    shareToken: req.params.shareToken,
    isPublic: true,
  }).select('+sharePasswordHash');

  if (!note) throw new AppError('Shared note not found or no longer public', 404);

  if (note.sharePasswordHash) {
    if (!password) {
      return res.status(401).json({ success: false, passwordRequired: true });
    }
    const match = await bcrypt.compare(password, note.sharePasswordHash);
    if (!match) {
      throw new AppError('Incorrect password', 401);
    }
  }

  res.status(200).json({
    success: true,
    note: {
      title: note.title,
      content: note.content,
      tags: note.tags,
      updatedAt: note.updatedAt,
    },
  });
});
