const express = require('express');
const { aiService, AIServiceError } = require('../services/aiService');
const { interviewQuestionPrompt, interviewFeedbackPrompt } = require('../prompts/interview');
const { proposalPrompt } = require('../prompts/proposal');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

router.post('/interview/question', async (req, res) => {
  try {
    const { role, kind = 'behavioral', level = 'junior' } = req.body;
    const data = await aiService.generateJSON(interviewQuestionPrompt({ role, kind, level }), { temperature: 0.7 });
    return res.json(data);
  } catch (err) {
    if (err instanceof AIServiceError) return res.status(502).json({ detail: err.message });
    return res.status(500).json({ detail: err.message });
  }
});

router.post('/interview/feedback', async (req, res) => {
  try {
    const { question, answer } = req.body;
    const data = await aiService.generateJSON(interviewFeedbackPrompt({ question, answer }), { temperature: 0.4 });
    return res.json(data);
  } catch (err) {
    if (err instanceof AIServiceError) return res.status(502).json({ detail: err.message });
    return res.status(500).json({ detail: err.message });
  }
});

router.post('/startup-idea', async (req, res) => {
  try {
    const { interests = [], skills = [] } = req.body;
    const prompt = `Generate 3 fresh, feasible startup ideas for a student with:
Interests: ${JSON.stringify(interests)}
Skills: ${JSON.stringify(skills)}

Return JSON: { "ideas": [{ "name": "...", "tagline": "...", "problem": "...", "solution": "...", "first_users": "...", "mvp_stack": [...], "weekend_milestone": "..." }] }`;
    const data = await aiService.generateJSON(prompt, { temperature: 0.85 });
    return res.json(data);
  } catch (err) {
    if (err instanceof AIServiceError) return res.status(502).json({ detail: err.message });
    return res.status(500).json({ detail: err.message });
  }
});

router.post('/hackathon-match', async (req, res) => {
  try {
    const { theme, availableRoles = [] } = req.body;
    const prompt = `Suggest the ideal teammate profile for a hackathon.
Theme: ${theme}
Roles already filled: ${JSON.stringify(availableRoles)}
Return JSON: { "ideal_teammate": { "role": "...", "skills": [...], "personality": "...", "icebreaker_question": "..." }, "team_strategy": "..." }`;
    const data = await aiService.generateJSON(prompt, { temperature: 0.6 });
    return res.json(data);
  } catch (err) {
    if (err instanceof AIServiceError) return res.status(502).json({ detail: err.message });
    return res.status(500).json({ detail: err.message });
  }
});

router.post('/coding-challenge', async (req, res) => {
  try {
    const { topic, difficulty = 'medium' } = req.body;
    const prompt = `Create a ${difficulty} coding challenge on ${topic}.
Return JSON: { "title": "...", "story": "...", "input_format": "...", "output_format": "...", "examples": [{ "input": "...", "output": "..." }], "constraints": [...], "hints": [...] }`;
    const data = await aiService.generateJSON(prompt, { temperature: 0.6 });
    return res.json(data);
  } catch (err) {
    if (err instanceof AIServiceError) return res.status(502).json({ detail: err.message });
    return res.status(500).json({ detail: err.message });
  }
});

router.post('/proposal', async (req, res) => {
  try {
    const { job, student } = req.body;
    const data = await aiService.generateJSON(proposalPrompt({ student, job }), { temperature: 0.6 });
    return res.json(data);
  } catch (err) {
    if (err instanceof AIServiceError) return res.status(502).json({ detail: err.message });
    return res.status(500).json({ detail: err.message });
  }
});

module.exports = router;
