import express from 'express';
import { summarize, actionItems, enhance, flashcards } from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requirePremium } from '../middleware/checkTierMiddleware.js';

const router = express.Router();

// All AI endpoints require authentication AND a premium subscription
router.use(protect, requirePremium);

router.post('/summarize', summarize);
router.post('/action-items', actionItems);
router.post('/enhance', enhance);
router.post('/flashcards', flashcards);

export default router;
