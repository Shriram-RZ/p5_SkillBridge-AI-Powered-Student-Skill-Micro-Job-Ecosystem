const express = require('express');
const { SkillAnalysis } = require('../models/Skill');
const { Application } = require('../models/Application');
const { Achievement, LearningProgress } = require('../models/Achievement');
const { Notification } = require('../models/Notification');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

router.get('/overview', async (req, res) => {
  try {
    const userId = req.user._id;
    const [latestSkill, appsCount, achievements, learning, notifications] = await Promise.all([
      SkillAnalysis.findOne({ userId }).sort({ createdAt: -1 }),
      Application.countDocuments({ userId }),
      Achievement.find({ userId }).sort({ unlockedAt: -1 }).limit(8),
      LearningProgress.find({ userId }).sort({ updatedAt: -1 }).limit(6),
      Notification.find({ userId, read: false }).sort({ createdAt: -1 }).limit(20),
    ]);

    return res.json({
      user: {
        id: req.user._id,
        fullName: req.user.fullName,
        xp: req.user.xp,
        level: req.user.level,
        streakDays: req.user.streakDays,
      },
      skill: {
        overallScore: latestSkill?.overallScore || 0,
        jobReadiness: latestSkill?.jobReadiness || 0,
        radar: latestSkill?.radar || null,
      },
      applicationsSent: appsCount,
      achievements: achievements.map(a => ({ code: a.code, title: a.title, icon: a.icon, unlockedAt: a.unlockedAt })),
      learningProgress: learning.map(l => ({ skill: l.skill, progress: l.progress, minutesSpent: l.minutesSpent })),
      notifications: notifications.map(n => ({ id: n._id, title: n.title, body: n.body, kind: n.kind, createdAt: n.createdAt })),
    });
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

module.exports = router;
