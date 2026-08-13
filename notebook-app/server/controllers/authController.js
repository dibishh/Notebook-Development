import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import validator from 'validator';
import User from '../models/User.js';
import { AppError } from '../middleware/errorHandler.js';

const ACCESS_EXPIRES = process.env.JWT_ACCESS_EXPIRES || '15m';
const REFRESH_EXPIRES = process.env.JWT_REFRESH_EXPIRES || '7d';

const signAccessToken = (user) =>
  jwt.sign({ id: user._id, tier: user.tier }, process.env.JWT_SECRET, {
    expiresIn: ACCESS_EXPIRES,
  });

const signRefreshToken = (user) =>
  jwt.sign(
    { id: user._id, v: user.refreshTokenVersion },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: REFRESH_EXPIRES }
  );

const cookieOptions = (maxAgeMs) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: maxAgeMs,
  path: '/',
});

const sendAuthCookies = (res, user) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  res.cookie('accessToken', accessToken, cookieOptions(15 * 60 * 1000)); // 15 min
  res.cookie('refreshToken', refreshToken, cookieOptions(7 * 24 * 60 * 60 * 1000)); // 7 days
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    throw new AppError('Name, email, and password are all required', 400);
  }
  if (!validator.isEmail(email)) {
    throw new AppError('Please provide a valid email address', 400);
  }
  if (password.length < 8) {
    throw new AppError('Password must be at least 8 characters long', 400);
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new AppError('An account with this email already exists', 409);
  }

  const user = await User.create({ name: name.trim(), email: email.toLowerCase(), password });

  sendAuthCookies(res, user);
  res.status(201).json({ success: true, user: user.toSafeObject() });
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new AppError('Email and password are required', 400);
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  sendAuthCookies(res, user);
  res.status(200).json({ success: true, user: user.toSafeObject() });
});

// @desc    Refresh access token using refresh token cookie
// @route   POST /api/auth/refresh
// @access  Public (requires valid refresh cookie)
export const refreshAccessToken = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) {
    throw new AppError('No refresh token provided', 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  } catch (err) {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  const user = await User.findById(decoded.id);
  if (!user || user.refreshTokenVersion !== decoded.v) {
    throw new AppError('Refresh token is no longer valid, please log in again', 401);
  }

  const accessToken = signAccessToken(user);
  res.cookie('accessToken', accessToken, cookieOptions(15 * 60 * 1000));
  res.status(200).json({ success: true, message: 'Access token refreshed' });
});

// @desc    Logout - clears auth cookies
// @route   POST /api/auth/logout
// @access  Private
export const logoutUser = asyncHandler(async (req, res) => {
  res.clearCookie('accessToken', cookieOptions(0));
  res.clearCookie('refreshToken', cookieOptions(0));
  res.status(200).json({ success: true, message: 'Logged out successfully' });
});

// @desc    Get current authenticated user's profile & tier
// @route   GET /api/auth/me
// @access  Private
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, user: req.user.toSafeObject() });
});

// @desc    Update theme preference
// @route   PATCH /api/auth/theme
// @access  Private
export const updateTheme = asyncHandler(async (req, res) => {
  const { theme } = req.body;
  if (!['light', 'dark'].includes(theme)) {
    throw new AppError('Theme must be "light" or "dark"', 400);
  }
  req.user.theme = theme;
  await req.user.save();
  res.status(200).json({ success: true, user: req.user.toSafeObject() });
});
