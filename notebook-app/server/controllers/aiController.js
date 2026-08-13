import asyncHandler from 'express-async-handler';
import { AppError } from '../middleware/errorHandler.js';
import {
  summarizeText,
  extractActionItems,
  enhanceText,
  generateFlashcards,
} from '../utils/geminiService.js';

const getTextInput = (req) => {
  const { text, noteId } = req.body;
  if (!text || !text.trim()) {
    throw new AppError('Field "text" is required', 400);
  }
  return text;
};

// @desc    Summarize note text into an executive summary
// @route   POST /api/ai/summarize
// @access  Private/Premium
export const summarize = asyncHandler(async (req, res) => {
  const text = getTextInput(req);
  const summary = await summarizeText(text);
  res.status(200).json({ success: true, summary });
});

// @desc    Extract action items / checklist from note content
// @route   POST /api/ai/action-items
// @access  Private/Premium
export const actionItems = asyncHandler(async (req, res) => {
  const text = getTextInput(req);
  const actionItemsMarkdown = await extractActionItems(text);
  res.status(200).json({ success: true, actionItems: actionItemsMarkdown });
});

// @desc    Improve grammar/tone/expand on the given text
// @route   POST /api/ai/enhance
// @access  Private/Premium
export const enhance = asyncHandler(async (req, res) => {
  const text = getTextInput(req);
  const { mode } = req.body; // 'grammar' | 'tone' | 'expand'
  const result = await enhanceText(text, mode);
  res.status(200).json({ success: true, result });
});

// @desc    Generate study flashcards from note content
// @route   POST /api/ai/flashcards
// @access  Private/Premium
export const flashcards = asyncHandler(async (req, res) => {
  const text = getTextInput(req);
  const cards = await generateFlashcards(text);
  res.status(200).json({ success: true, flashcards: cards });
});
