const express = require('express');
const { User, StudentProfile, StartupProfile } = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

router.get('/me', (req, res) => {
  const { user } = req;
  return res.json({
    id: user._id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    xp: user.xp,
    level: user.level,
    streakDays: user.streakDays,
    studentProfile: user.studentProfile,
    startupProfile: user.startupProfile,
  });
});

router.patch('/me', async (req, res) => {
  try {
    const { fullName, avatarUrl } = req.body;
    const updates = {};
    if (fullName) updates.fullName = fullName;
    if (avatarUrl) updates.avatarUrl = avatarUrl;

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true });
    return res.json({ id: user._id, email: user.email, fullName: user.fullName, role: user.role });
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.patch('/me/profile', async (req, res) => {
  try {
    const { role } = req.user;
    if (role === 'student') {
      const profile = await StudentProfile.findOneAndUpdate(
        { userId: req.user._id },
        req.body,
        { new: true, upsert: true }
      );
      return res.json(profile);
    } else {
      const profile = await StartupProfile.findOneAndUpdate(
        { userId: req.user._id },
        req.body,
        { new: true, upsert: true }
      );
      return res.json(profile);
    }
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

module.exports = router;
