import express from 'express';
import {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
  getKnowledgeGraph,
  toggleShare,
  getPublicNote,
} from '../controllers/noteController.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';
import { requirePremium, enforceNoteLimit } from '../middleware/checkTierMiddleware.js';

const router = express.Router();

// Public share access (no auth required)
router.post('/public/:shareToken', getPublicNote);

// Premium-only: knowledge graph (must be declared before "/:id" to avoid collision)
router.get('/graph', protect, requirePremium, getKnowledgeGraph);

router.route('/').post(protect, enforceNoteLimit, createNote).get(protect, getNotes);

router
  .route('/:id')
  .get(protect, getNoteById)
  .put(protect, updateNote)
  .delete(protect, deleteNote);

router.post('/:id/share', protect, toggleShare);

export default router;
