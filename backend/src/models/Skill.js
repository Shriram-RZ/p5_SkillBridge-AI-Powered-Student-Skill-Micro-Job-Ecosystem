const mongoose = require('mongoose');
const crypto = require('crypto');

const skillAnalysisSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  overallScore: { type: Number, default: 0 },
  technicalScore: { type: Number, default: 0 },
  softScore: { type: Number, default: 0 },
  projectScore: { type: Number, default: 0 },
  jobReadiness: { type: Number, default: 0 },
  radar: mongoose.Schema.Types.Mixed,
  strengths: [String],
  weaknesses: [String],
  missingSkills: [String],
  growthRecommendations: [mongoose.Schema.Types.Mixed],
  summary: String,
}, { timestamps: true });

const portfolioSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  summary: String,
  template: { type: String, default: 'default' },
  projects: [mongoose.Schema.Types.Mixed],
  caseStudies: [mongoose.Schema.Types.Mixed],
  publicSlug: { type: String, unique: true, default: () => crypto.randomBytes(6).toString('hex') },
  isPublished: { type: Boolean, default: false },
}, { timestamps: true });

const SkillAnalysis = mongoose.model('SkillAnalysis', skillAnalysisSchema);
const Portfolio = mongoose.model('Portfolio', portfolioSchema);

module.exports = { SkillAnalysis, Portfolio };
