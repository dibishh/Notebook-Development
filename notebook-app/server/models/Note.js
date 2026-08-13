import mongoose from 'mongoose';
import crypto from 'crypto';

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 200,
      default: 'Untitled Note',
    },
    // Rich text content stored as JSON (block-based editor) OR HTML string
    content: {
      type: mongoose.Schema.Types.Mixed,
      default: '',
    },
    // Flattened plain-text version of content, kept in sync for search/AI use
    plainText: {
      type: String,
      default: '',
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    folder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Folder',
      default: null,
    },
    tags: {
      type: [String],
      default: [],
      set: (tags) => tags.map((t) => t.trim().toLowerCase()).filter(Boolean),
    },
    linkedNotes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Note',
      },
    ],
    isPublic: {
      type: Boolean,
      default: false,
    },
    shareToken: {
      type: String,
      default: null,
      unique: true,
      sparse: true,
    },
    sharePasswordHash: {
      type: String,
      default: null,
      select: false,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Full text index for global search across title + plainText + tags
noteSchema.index({ title: 'text', plainText: 'text', tags: 'text' });
noteSchema.index({ user: 1, isArchived: 1, updatedAt: -1 });

// Generate a unique share token when a note is made public and doesn't have one yet
noteSchema.methods.ensureShareToken = function ensureShareToken() {
  if (!this.shareToken) {
    this.shareToken = crypto.randomBytes(16).toString('hex');
  }
  return this.shareToken;
};

// Extract [[Note Title]] style backlink syntax from plainText.
// Returns an array of referenced titles (case-insensitive matching done in controller).
noteSchema.methods.extractBacklinkTitles = function extractBacklinkTitles() {
  const matches = [...(this.plainText || '').matchAll(/\[\[([^\]]+)\]\]/g)];
  return matches.map((m) => m[1].trim()).filter(Boolean);
};

const Note = mongoose.model('Note', noteSchema);
export default Note;
