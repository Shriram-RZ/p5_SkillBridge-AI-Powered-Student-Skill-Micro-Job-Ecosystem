const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetType: { type: String, enum: ['micro_job', 'internship'], required: true },
  targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
  status: { type: String, enum: ['pending', 'reviewing', 'accepted', 'rejected'], default: 'pending' },
  proposal: String,
  portfolioUrl: String,
  matchScore: Number,
}, { timestamps: true });

const Application = mongoose.model('Application', applicationSchema);
module.exports = { Application };
