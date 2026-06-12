const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  code: { type: String, required: true },
  title: { type: String, required: true },
  icon: String,
  xpReward: { type: Number, default: 0 },
  unlockedAt: { type: Date, default: Date.now },
}, { timestamps: true });

const learningProgressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  skill: { type: String, required: true },
  progress: { type: Number, default: 0 },
  minutesSpent: { type: Number, default: 0 },
}, { timestamps: true });

const Achievement = mongoose.model('Achievement', achievementSchema);
const LearningProgress = mongoose.model('LearningProgress', learningProgressSchema);

module.exports = { Achievement, LearningProgress };
