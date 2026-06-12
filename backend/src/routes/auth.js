const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, StudentProfile, StartupProfile } = require('../models/User');
const authMiddleware = require('../middleware/auth');
const config = require('../config/config');

const router = express.Router();

const isProduction = config.ENVIRONMENT === 'production';

function issueTokens(user) {
  const accessToken = jwt.sign(
    { sub: user._id.toString(), type: 'access', role: user.role },
    config.JWT_SECRET,
    { expiresIn: config.JWT_ACCESS_EXPIRES_MIN * 60 }
  );
  const refreshToken = jwt.sign(
    { sub: user._id.toString(), type: 'refresh' },
    config.JWT_SECRET,
    { expiresIn: `${config.JWT_REFRESH_EXPIRES_DAYS}d` }
  );
  return { accessToken, refreshToken };
}

function setAuthCookies(res, tokens) {
  res.cookie('sb_access', tokens.accessToken, {
    httpOnly: true, secure: isProduction, sameSite: 'lax',
    maxAge: config.JWT_ACCESS_EXPIRES_MIN * 60 * 1000, path: '/',
  });
  res.cookie('sb_refresh', tokens.refreshToken, {
    httpOnly: true, secure: isProduction, sameSite: 'lax',
    maxAge: config.JWT_REFRESH_EXPIRES_DAYS * 86400 * 1000, path: '/',
  });
}

function serializeUser(user, tokens) {
  return {
    user: {
      id: user._id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      xp: user.xp,
      level: user.level,
      streakDays: user.streakDays,
    },
    tokens,
  };
}

router.post('/signup', async (req, res) => {
  try {
    const { email, password, fullName, role = 'student' } = req.body;
    if (!email || !password || !fullName) return res.status(400).json({ detail: 'email, password, and fullName are required' });

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ detail: 'Email already registered' });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ email: email.toLowerCase(), passwordHash, fullName, role });

    if (role === 'student') {
      await StudentProfile.create({ userId: user._id });
    } else {
      await StartupProfile.create({ userId: user._id, companyName: fullName });
    }

    const tokens = issueTokens(user);
    setAuthCookies(res, tokens);
    return res.status(201).json(serializeUser(user, tokens));
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase() });
    if (!user) return res.status(401).json({ detail: 'Invalid email or password' });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(401).json({ detail: 'Invalid email or password' });
    if (!user.isActive) return res.status(403).json({ detail: 'Account is disabled' });

    const tokens = issueTokens(user);
    setAuthCookies(res, tokens);
    return res.json(serializeUser(user, tokens));
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie('sb_access', { path: '/' });
  res.clearCookie('sb_refresh', { path: '/' });
  return res.status(204).send();
});

router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(401).json({ detail: 'Refresh token required' });

    const decoded = jwt.verify(refreshToken, config.JWT_SECRET);
    if (decoded.type !== 'refresh') return res.status(401).json({ detail: 'Wrong token type' });

    const user = await User.findById(decoded.sub);
    if (!user || !user.isActive) return res.status(401).json({ detail: 'User not found' });

    const tokens = issueTokens(user);
    setAuthCookies(res, tokens);
    return res.json(tokens);
  } catch {
    return res.status(401).json({ detail: 'Invalid or expired token' });
  }
});

router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase() });
    if (user) {
      const token = jwt.sign({ sub: user._id.toString(), type: 'reset' }, config.JWT_SECRET, { expiresIn: '30m' });
      return res.json({ message: 'If the email exists, a reset link has been sent.', resetToken: token });
    }
    return res.json({ message: 'If the email exists, a reset link has been sent.' });
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.post('/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;
    const decoded = jwt.verify(token, config.JWT_SECRET);
    if (decoded.type !== 'reset') return res.status(400).json({ detail: 'Invalid reset token' });

    const user = await User.findById(decoded.sub);
    if (!user) return res.status(404).json({ detail: 'User not found' });

    user.passwordHash = await bcrypt.hash(password, 12);
    await user.save();
    return res.status(204).send();
  } catch {
    return res.status(400).json({ detail: 'Invalid or expired token' });
  }
});

router.get('/me', authMiddleware, (req, res) => {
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

module.exports = router;
