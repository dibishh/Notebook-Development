import mongoose from 'mongoose';

const folderSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Folder name is required'],
      trim: true,
      maxlength: 60,
    },
    color: {
      type: String,
      default: '#6366F1', // indigo-500 default
      match: [/^#([0-9A-Fa-f]{3}){1,2}$/, 'Color must be a valid hex code'],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

folderSchema.index({ user: 1, name: 1 }, { unique: true });

const Folder = mongoose.model('Folder', folderSchema);
export default Folder;
