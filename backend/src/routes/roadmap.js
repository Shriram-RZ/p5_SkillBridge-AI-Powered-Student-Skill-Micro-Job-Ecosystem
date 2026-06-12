const express = require('express');
const { CareerRoadmap, RoadmapStep } = require('../models/Roadmap');
const { aiService, AIServiceError } = require('../services/aiService');
const { CAREER_SYSTEM, roadmapPrompt } = require('../prompts/career');
const { User } = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

router.post('/', async (req, res) => {
  try {
    const { targetRole, timeframeMonths = 6, currentSkills, interests } = req.body;
    if (!targetRole) return res.status(400).json({ detail: 'targetRole is required' });

    const profile = req.user.studentProfile;
    const prompt = roadmapPrompt({
      targetRole,
      timeframeMonths,
      currentSkills: currentSkills || profile?.skills || [],
      interests: interests || profile?.interests || [],
    });

    let data;
    try {
      data = await aiService.generateJSON(prompt, { system: CAREER_SYSTEM, temperature: 0.5 });
    } catch (err) {
      if (err instanceof AIServiceError) return res.status(502).json({ detail: err.message });
      throw err;
    }

    const roadmap = await CareerRoadmap.create({
      userId: req.user._id,
      targetRole,
      timeframeMonths,
      summary: data.summary,
      milestones: data.milestones || [],
      recommendedSkills: data.recommended_skills || [],
      recommendedProjects: data.recommended_projects || [],
    });

    const steps = data.steps || [];
    await Promise.all(steps.map((step, idx) =>
      RoadmapStep.create({
        roadmapId: roadmap._id,
        orderIndex: step.order_index ?? idx,
        title: step.title || `Step ${idx + 1}`,
        description: step.description,
        category: step.category,
        durationWeeks: step.duration_weeks,
        resources: step.resources || [],
      })
    ));

    const populated = await CareerRoadmap.findById(roadmap._id).populate({ path: 'steps', options: { sort: { orderIndex: 1 } } });
    return res.status(201).json(populated);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const rows = await CareerRoadmap.find({ userId: req.user._id }).sort({ createdAt: -1 })
      .populate({ path: 'steps', options: { sort: { orderIndex: 1 } } });
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.get('/:roadmapId', async (req, res) => {
  try {
    const roadmap = await CareerRoadmap.findOne({ _id: req.params.roadmapId, userId: req.user._id })
      .populate({ path: 'steps', options: { sort: { orderIndex: 1 } } });
    if (!roadmap) return res.status(404).json({ detail: 'Roadmap not found' });
    return res.json(roadmap);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.post('/:roadmapId/steps/:stepId/toggle', async (req, res) => {
  try {
    const roadmap = await CareerRoadmap.findOne({ _id: req.params.roadmapId, userId: req.user._id });
    if (!roadmap) return res.status(404).json({ detail: 'Roadmap not found' });

    const step = await RoadmapStep.findOne({ _id: req.params.stepId, roadmapId: roadmap._id });
    if (!step) return res.status(404).json({ detail: 'Step not found' });

    step.completed = !step.completed;
    await step.save();

    if (step.completed) {
      await User.findByIdAndUpdate(req.user._id, { $inc: { xp: 25 } });
    }

    const populated = await CareerRoadmap.findById(roadmap._id)
      .populate({ path: 'steps', options: { sort: { orderIndex: 1 } } });
    return res.json(populated);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

module.exports = router;
