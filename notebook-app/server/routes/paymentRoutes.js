import express from 'express';
import { mockCheckout, mockCancel, billingStatus } from '../controllers/paymentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/checkout', protect, mockCheckout);
router.post('/cancel', protect, mockCancel);
router.get('/status', protect, billingStatus);

export default router;
