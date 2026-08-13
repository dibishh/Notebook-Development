import asyncHandler from 'express-async-handler';
import Note from '../models/Note.js';
import { AppError } from './errorHandler.js';

export const FREE_NOTE_LIMIT = 15;
export const FREE_STORAGE_LIMIT_BYTES = 1 * 1024 * 1024 * 1024; // 1GB

/**
 * Blocks access entirely unless the authenticated user is on the premium tier.
 * Use on: AI endpoints, Knowledge Graph endpoint, PDF export endpoint.
 */
export const requirePremium = (req, res, next) => {
  if (!req.user) {
    throw new AppError('Not authorized', 401);
  }
  if (req.user.tier !== 'premium') {
    res.status(403).json({
      success: false,
      message: 'This feature requires a Premium subscription.',
      upgradeRequired: true,
      feature: req.baseUrl + req.path,
    });
    return;
  }
  next();
};

/**
 * Blocks note creation once a free-tier user hits the note cap.
 * Premium users bypass the check entirely.
 */
export const enforceNoteLimit = asyncHandler(async (req, res, next) => {
  if (!req.user) {
    throw new AppError('Not authorized', 401);
  }
  if (req.user.tier === 'premium') return next();

  const noteCount = await Note.countDocuments({ user: req.user._id, isArchived: false });
  if (noteCount >= FREE_NOTE_LIMIT) {
    res.status(403).json({
      success: false,
      message: `Free plan is limited to ${FREE_NOTE_LIMIT} notes. Upgrade to Premium for unlimited notes.`,
      upgradeRequired: true,
    });
    return;
  }
  next();
});
