const mongoose = require('mongoose');

const collaborationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['project', 'hackathon', 'study_group'], default: 'project' },
  skillsNeeded: [String],
  members: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    role: String,
    joinedAt: { type: Date, default: Date.now },
  }],
  isOpen: { type: Boolean, default: true },
}, { timestamps: true });

const Collaboration = mongoose.model('Collaboration', collaborationSchema);
module.exports = { Collaboration };
