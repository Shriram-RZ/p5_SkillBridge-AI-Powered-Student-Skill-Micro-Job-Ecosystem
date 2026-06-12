const mongoose = require('mongoose');

const roadmapStepSchema = new mongoose.Schema({
  roadmapId: { type: mongoose.Schema.Types.ObjectId, ref: 'CareerRoadmap', required: true },
  orderIndex: { type: Number, default: 0 },
  title: { type: String, required: true },
  description: String,
  category: String,
  durationWeeks: Number,
  resources: [mongoose.Schema.Types.Mixed],
  completed: { type: Boolean, default: false },
}, { timestamps: true });

const careerRoadmapSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetRole: { type: String, required: true },
  timeframeMonths: { type: Number, default: 6 },
  summary: String,
  milestones: [mongoose.Schema.Types.Mixed],
  recommendedSkills: [mongoose.Schema.Types.Mixed],
  recommendedProjects: [mongoose.Schema.Types.Mixed],
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

careerRoadmapSchema.virtual('steps', {
  ref: 'RoadmapStep',
  localField: '_id',
  foreignField: 'roadmapId',
  options: { sort: { orderIndex: 1 } },
});

const CareerRoadmap = mongoose.model('CareerRoadmap', careerRoadmapSchema);
const RoadmapStep = mongoose.model('RoadmapStep', roadmapStepSchema);

module.exports = { CareerRoadmap, RoadmapStep };
