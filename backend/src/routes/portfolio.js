const express = require('express');
const { Portfolio } = require('../models/Skill');
const { aiService, AIServiceError } = require('../services/aiService');
const { portfolioPrompt } = require('../prompts/portfolio');
const { resumeOptimizePrompt } = require('../prompts/resume');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  try {
    const rows = await Portfolio.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, summary, template = 'default', projects } = req.body;
    let caseStudies = [];
    let finalSummary = summary;

    if (projects?.length) {
      try {
        const data = await aiService.generateJSON(
          portfolioPrompt({
            student: { name: req.user.fullName, headline: req.user.studentProfile?.headline, skills: req.user.studentProfile?.skills || [] },
            projects,
          }),
          { temperature: 0.6 }
        );
        if (data) {
          finalSummary = finalSummary || data.summary;
          caseStudies = data.case_studies || [];
        }
      } catch {}
    }

    const portfolio = await Portfolio.create({ userId: req.user._id, title, summary: finalSummary, template, projects: projects || [], caseStudies });
    return res.status(201).json(portfolio);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.get('/public/:slug', async (req, res) => {
  try {
    const portfolio = await Portfolio.findOne({ publicSlug: req.params.slug, isPublished: true });
    if (!portfolio) return res.status(404).json({ detail: 'Portfolio not found' });
    return res.json(portfolio);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.get('/:portfolioId', authMiddleware, async (req, res) => {
  try {
    const portfolio = await Portfolio.findOne({ _id: req.params.portfolioId, userId: req.user._id });
    if (!portfolio) return res.status(404).json({ detail: 'Portfolio not found' });
    return res.json(portfolio);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.post('/:portfolioId/publish', authMiddleware, async (req, res) => {
  try {
    const portfolio = await Portfolio.findOneAndUpdate(
      { _id: req.params.portfolioId, userId: req.user._id },
      { isPublished: true },
      { new: true }
    );
    if (!portfolio) return res.status(404).json({ detail: 'Portfolio not found' });
    return res.json(portfolio);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.post('/optimize-resume', authMiddleware, async (req, res) => {
  try {
    const { resumeText, targetRole } = req.body;
    if (!resumeText) return res.status(400).json({ detail: 'resumeText is required' });

    try {
      const data = await aiService.generateJSON(resumeOptimizePrompt({ resumeText, targetRole }), { temperature: 0.4 });
      return res.json(data || {});
    } catch (err) {
      if (err instanceof AIServiceError) return res.status(502).json({ detail: err.message });
      throw err;
    }
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

module.exports = router;
