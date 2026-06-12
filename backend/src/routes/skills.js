const express = require('express');
const { SkillAnalysis } = require('../models/Skill');
const { aiService, AIServiceError } = require('../services/aiService');
const { SKILL_SYSTEM, skillAnalysisPrompt } = require('../prompts/skill');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

router.post('/analyze', async (req, res) => {
  try {
    const { resumeText, githubUrl, portfolioUrl, linkedinSummary, targetRole, projects } = req.body;
    const profile = req.user.studentProfile;

    const prompt = skillAnalysisPrompt({
      resumeText,
      githubUrl: githubUrl || profile?.githubUrl,
      portfolioUrl: portfolioUrl || profile?.websiteUrl,
      linkedinSummary,
      targetRole: targetRole || profile?.targetRole,
      projects,
    });

    let data;
    try {
      data = await aiService.generateJSON(prompt, { system: SKILL_SYSTEM, temperature: 0.4 });
    } catch (err) {
      if (err instanceof AIServiceError) return res.status(502).json({ detail: err.message });
      throw err;
    }

    if (typeof data !== 'object' || Array.isArray(data)) return res.status(502).json({ detail: 'Unexpected AI response shape' });

    const analysis = await SkillAnalysis.create({
      userId: req.user._id,
      overallScore: parseFloat(data.overall_score || 0),
      technicalScore: parseFloat(data.technical_score || 0),
      softScore: parseFloat(data.soft_score || 0),
      projectScore: parseFloat(data.project_score || 0),
      jobReadiness: parseFloat(data.job_readiness || 0),
      radar: data.radar,
      strengths: data.strengths || [],
      weaknesses: data.weaknesses || [],
      missingSkills: data.missing_skills || [],
      growthRecommendations: data.growth_recommendations || [],
      summary: data.summary,
    });

    return res.status(201).json(analysis);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.get('/latest', async (req, res) => {
  try {
    const analysis = await SkillAnalysis.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
    if (!analysis) return res.status(404).json({ detail: 'No analysis yet' });
    return res.json(analysis);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.get('/history', async (req, res) => {
  try {
    const rows = await SkillAnalysis.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(20);
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

module.exports = router;
