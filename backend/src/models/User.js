const mongoose = require('mongoose');

const studentProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  headline: String,
  bio: String,
  githubUrl: String,
  websiteUrl: String,
  linkedinUrl: String,
  targetRole: String,
  skills: [String],
  interests: [String],
  resumeUrl: String,
  avatarUrl: String,
}, { timestamps: true });

const startupProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  companyName: String,
  website: String,
  industry: String,
  bio: String,
  logoUrl: String,
}, { timestamps: true });

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  fullName: { type: String, required: true },
  role: { type: String, enum: ['student', 'startup', 'recruiter', 'business'], default: 'student' },
  isActive: { type: Boolean, default: true },
  xp: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  streakDays: { type: Number, default: 0 },
  avatarUrl: String,
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
const StudentProfile = mongoose.model('StudentProfile', studentProfileSchema);
const StartupProfile = mongoose.model('StartupProfile', startupProfileSchema);

module.exports = { User, StudentProfile, StartupProfile };
