const express = require('express');
const { Collaboration } = require('../models/Collaboration');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const rooms = await Collaboration.find({ isOpen: true }).sort({ createdAt: -1 }).limit(50);
    return res.json(rooms);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title, description, type = 'project', skillsNeeded = [] } = req.body;
    if (!title) return res.status(400).json({ detail: 'title is required' });

    const collab = await Collaboration.create({
      title, description, type, skillsNeeded,
      createdBy: req.user._id,
      members: [{ userId: req.user._id, role: 'owner' }],
    });
    return res.status(201).json(collab);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.post('/:collabId/join', async (req, res) => {
  try {
    const collab = await Collaboration.findById(req.params.collabId);
    if (!collab) return res.status(404).json({ detail: 'Collaboration not found' });

    const alreadyMember = collab.members.some(m => m.userId.toString() === req.user._id.toString());
    if (!alreadyMember) {
      collab.members.push({ userId: req.user._id, role: req.body.role || 'member' });
      await collab.save();
    }
    return res.json(collab);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.get('/:collabId', async (req, res) => {
  try {
    const collab = await Collaboration.findById(req.params.collabId);
    if (!collab) return res.status(404).json({ detail: 'Collaboration not found' });
    return res.json(collab);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

module.exports = router;
