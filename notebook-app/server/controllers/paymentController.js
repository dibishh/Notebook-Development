import asyncHandler from 'express-async-handler';
import crypto from 'crypto';
import { AppError } from '../middleware/errorHandler.js';

/**
 * This is a MOCK payment integration for sandbox/demo purposes.
 * In production, replace with real Stripe Checkout Sessions or PayPal orders,
 * and upgrade the user's tier inside a verified webhook handler instead of
 * a client-triggered endpoint like this one.
 */

// @desc    Simulate a checkout session and upgrade the user to premium
// @route   POST /api/payment/checkout
// @access  Private
export const mockCheckout = asyncHandler(async (req, res) => {
  const { plan = 'monthly' } = req.body;
  const validPlans = ['monthly', 'yearly'];
  if (!validPlans.includes(plan)) {
    throw new AppError('Invalid plan selected', 400);
  }

  // Simulate a fake payment provider customer/session id
  const fakeSessionId = `mock_sess_${crypto.randomBytes(8).toString('hex')}`;
  const fakeCustomerId = req.user.stripeCustomerId || `mock_cus_${crypto.randomBytes(8).toString('hex')}`;

  req.user.tier = 'premium';
  req.user.subscriptionActive = true;
  req.user.stripeCustomerId = fakeCustomerId;
  await req.user.save();

  res.status(200).json({
    success: true,
    message: 'Checkout simulated successfully. Account upgraded to Premium.',
    session: {
      id: fakeSessionId,
      plan,
      customerId: fakeCustomerId,
      status: 'complete',
    },
    user: req.user.toSafeObject(),
  });
});

// @desc    Simulate cancelling a subscription, downgrading back to free
// @route   POST /api/payment/cancel
// @access  Private
export const mockCancel = asyncHandler(async (req, res) => {
  req.user.tier = 'free';
  req.user.subscriptionActive = false;
  await req.user.save();

  res.status(200).json({
    success: true,
    message: 'Subscription cancelled. Account downgraded to Free.',
    user: req.user.toSafeObject(),
  });
});

// @desc    Get current billing/tier status
// @route   GET /api/payment/status
// @access  Private
export const billingStatus = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    tier: req.user.tier,
    subscriptionActive: req.user.subscriptionActive,
  });
});
