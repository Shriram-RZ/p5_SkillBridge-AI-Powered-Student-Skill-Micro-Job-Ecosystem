const jwt = require('jsonwebtoken');
const config = require('../config/config');
const { User, StudentProfile, StartupProfile } = require('../models/User');

const authMiddleware = async (req, res, next) => {
  try {
    let token = req.cookies?.sb_access;
    if (!token) {
      const authHeader = req.headers.authorization;
      if (authHeader?.startsWith('Bearer ')) {
        token = authHeader.slice(7);
      }
    }
    if (!token) return res.status(401).json({ detail: 'Not authenticated' });

    const decoded = jwt.verify(token, config.JWT_SECRET);
    if (decoded.type !== 'access') return res.status(401).json({ detail: 'Wrong token type' });

    const user = await User.findById(decoded.sub).lean();
    if (!user || !user.isActive) return res.status(401).json({ detail: 'User not found or inactive' });

    const [studentProfile, startupProfile] = await Promise.all([
      StudentProfile.findOne({ userId: user._id }).lean(),
      StartupProfile.findOne({ userId: user._id }).lean(),
    ]);

    req.user = { ...user, studentProfile, startupProfile };
    next();
  } catch {
    return res.status(401).json({ detail: 'Invalid or expired token' });
  }
};

module.exports = authMiddleware;
