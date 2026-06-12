const mongoose = require('mongoose');

const microJobSchema = new mongoose.Schema({
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  skillsRequired: [String],
  budgetMin: Number,
  budgetMax: Number,
  remote: { type: Boolean, default: true },
  deadline: Date,
  status: { type: String, enum: ['open', 'closed', 'filled'], default: 'open' },
}, { timestamps: true });

const internshipSchema = new mongoose.Schema({
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  company: String,
  description: { type: String, required: true },
  skillsRequired: [String],
  stipend: Number,
  durationMonths: Number,
  remote: { type: Boolean, default: true },
  deadline: Date,
  status: { type: String, enum: ['open', 'closed', 'filled'], default: 'open' },
}, { timestamps: true });

const MicroJob = mongoose.model('MicroJob', microJobSchema);
const Internship = mongoose.model('Internship', internshipSchema);

module.exports = { MicroJob, Internship };
