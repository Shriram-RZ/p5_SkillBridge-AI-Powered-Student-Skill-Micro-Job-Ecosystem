const express = require('express');
const { ChatSession, ChatMessage } = require('../models/Chat');
const { aiService, AIServiceError } = require('../services/aiService');
const { studyAssistantSystem } = require('../prompts/study');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

const KIND_SYSTEM = {
  study: studyAssistantSystem,
  mentor: 'You are SkillBridge AI Mentor — a friendly senior who has shipped real products and gives short, specific advice.',
  interview: 'You are SkillBridge AI Interview Coach — run a mock interview, ask one question at a time, and give a brief assessment after each answer.',
  proposal: 'You are SkillBridge AI Proposal Writer — help craft compelling freelance proposals; ask for missing info before writing.',
};

router.get('/sessions', async (req, res) => {
  try {
    const sessions = await ChatSession.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return res.json(sessions);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.post('/sessions', async (req, res) => {
  try {
    const { title = 'New chat', kind = 'study' } = req.body;
    const session = await ChatSession.create({ userId: req.user._id, title, kind });
    return res.status(201).json(session);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.get('/sessions/:sessionId', async (req, res) => {
  try {
    const session = await ChatSession.findOne({ _id: req.params.sessionId, userId: req.user._id });
    if (!session) return res.status(404).json({ detail: 'Session not found' });
    const messages = await ChatMessage.find({ sessionId: session._id }).sort({ createdAt: 1 });
    return res.json({ ...session.toObject(), messages });
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.post('/sessions/:sessionId/messages', async (req, res) => {
  try {
    const session = await ChatSession.findOne({ _id: req.params.sessionId, userId: req.user._id });
    if (!session) return res.status(404).json({ detail: 'Session not found' });

    await ChatMessage.create({ sessionId: session._id, role: 'user', content: req.body.content });

    const history = await ChatMessage.find({ sessionId: session._id }).sort({ createdAt: -1 }).limit(12);
    history.reverse();
    const transcript = history.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n');
    const system = KIND_SYSTEM[session.kind] || studyAssistantSystem;

    let reply;
    try {
      reply = await aiService.generate(transcript, { system, temperature: 0.7 });
    } catch (err) {
      if (err instanceof AIServiceError) return res.status(502).json({ detail: err.message });
      throw err;
    }

    const assistantMsg = await ChatMessage.create({ sessionId: session._id, role: 'assistant', content: reply || '' });
    return res.json(assistantMsg);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.post('/sessions/:sessionId/stream', async (req, res) => {
  try {
    const session = await ChatSession.findOne({ _id: req.params.sessionId, userId: req.user._id });
    if (!session) return res.status(404).json({ detail: 'Session not found' });

    await ChatMessage.create({ sessionId: session._id, role: 'user', content: req.body.content });

    const history = await ChatMessage.find({ sessionId: session._id }).sort({ createdAt: -1 }).limit(12);
    history.reverse();
    const transcript = history.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n');
    const system = KIND_SYSTEM[session.kind] || studyAssistantSystem;

    try {
      const fullText = await aiService.streamToResponse(transcript, { system, temperature: 0.7 }, res);
      await ChatMessage.create({ sessionId: session._id, role: 'assistant', content: fullText });
    } catch (err) {
      if (!res.headersSent) return res.status(502).json({ detail: err.message });
      res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
      res.write('data: [DONE]\n\n');
      res.end();
    }
  } catch (err) {
    if (!res.headersSent) return res.status(500).json({ detail: err.message });
  }
});

module.exports = router;
