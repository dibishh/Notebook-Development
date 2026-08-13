import asyncHandler from 'express-async-handler';
import Folder from '../models/Folder.js';
import Note from '../models/Note.js';
import { AppError } from '../middleware/errorHandler.js';

// @desc    Create a folder
// @route   POST /api/folders
// @access  Private
export const createFolder = asyncHandler(async (req, res) => {
  const { name, color } = req.body;
  if (!name?.trim()) throw new AppError('Folder name is required', 400);

  const folder = await Folder.create({ name: name.trim(), color, user: req.user._id });
  res.status(201).json({ success: true, folder });
});

// @desc    List folders for the user
// @route   GET /api/folders
// @access  Private
export const getFolders = asyncHandler(async (req, res) => {
  const folders = await Folder.find({ user: req.user._id }).sort({ name: 1 });
  res.status(200).json({ success: true, folders });
});

// @desc    Update a folder
// @route   PUT /api/folders/:id
// @access  Private
export const updateFolder = asyncHandler(async (req, res) => {
  const folder = await Folder.findOne({ _id: req.params.id, user: req.user._id });
  if (!folder) throw new AppError('Folder not found', 404);

  const { name, color } = req.body;
  if (name !== undefined) folder.name = name.trim();
  if (color !== undefined) folder.color = color;
  await folder.save();

  res.status(200).json({ success: true, folder });
});

// @desc    Delete a folder (notes inside become un-foldered, not deleted)
// @route   DELETE /api/folders/:id
// @access  Private
export const deleteFolder = asyncHandler(async (req, res) => {
  const folder = await Folder.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!folder) throw new AppError('Folder not found', 404);

  await Note.updateMany({ user: req.user._id, folder: folder._id }, { $set: { folder: null } });

  res.status(200).json({ success: true, message: 'Folder deleted' });
});
