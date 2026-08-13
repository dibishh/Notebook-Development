import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 8,
      select: false,
    },
    tier: {
      type: String,
      enum: ['free', 'premium'],
      default: 'free',
    },
    stripeCustomerId: {
      type: String,
      default: null,
    },
    subscriptionActive: {
      type: Boolean,
      default: false,
    },
    refreshTokenVersion: {
      // Incrementing this invalidates all previously issued refresh tokens (logout-all / security)
      type: Number,
      default: 0,
    },
    theme: {
      type: String,
      enum: ['light', 'dark'],
      default: 'light',
    },
  },
  { timestamps: true }
);

userSchema.index({ email: 1 });

// Hash password before saving if it was modified
userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Instance method to compare candidate password with stored hash
userSchema.methods.matchPassword = async function matchPassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

// Never leak password/version fields even if select() forgets to exclude
userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    tier: this.tier,
    subscriptionActive: this.subscriptionActive,
    theme: this.theme,
    createdAt: this.createdAt,
  };
};

const User = mongoose.model('User', userSchema);
export default User;
