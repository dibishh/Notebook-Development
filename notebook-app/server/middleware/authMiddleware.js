import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import { AppError } from './errorHandler.js';

/**
 * Protects routes by requiring a valid access token.
 * Reads the token from the HTTP-only cookie `accessToken`, falling back to
 * an Authorization: Bearer header for API clients that can't use cookies.
 */
export const protect = asyncHandler(async (req, res, next) => {
  let token = req.cookies?.accessToken;

  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw new AppError('Not authorized, no access token provided', 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new AppError('Not authorized, invalid or expired token', 401);
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    throw new AppError('Not authorized, user no longer exists', 401);
  }

  req.user = user;
  next();
});

/**
 * Optional auth: attaches req.user if a valid token is present, but does not
 * block the request if it's missing. Useful for public-note endpoints that
 * behave slightly differently for logged-in owners.
 */
export const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.accessToken;
  if (!token) return next();

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (user) req.user = user;
  } catch (err) {
    // Silently ignore invalid tokens for optional auth
  }
  next();
});
