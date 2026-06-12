const express = require('express');
const { MicroJob, Internship } = require('../models/Job');
const { Application } = require('../models/Application');
const { aiService, AIServiceError } = require('../services/aiService');
const { jobMatchPrompt } = require('../prompts/jobMatch');
const { proposalPrompt } = require('../prompts/proposal');
const { User } = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

function serializeJob(job) {
  return { id: job._id.toString(), title: job.title, description: job.description, skillsRequired: job.skillsRequired || [] };
}

function serializeStudent(user) {
  const p = user.studentProfile || {};
  return { name: user.fullName, headline: p.headline, skills: p.skills || [], interests: p.interests || [], targetRole: p.targetRole, bio: p.bio };
}

// Public job listings
router.get('/', async (req, res) => {
  try {
    const { q, skill, remote, limit = 50 } = req.query;
    const filter = { status: 'open' };
    if (remote !== undefined) filter.remote = remote === 'true';
    if (q) filter.$or = [{ title: new RegExp(q, 'i') }, { description: new RegExp(q, 'i') }];

    let jobs = await MicroJob.find(filter).sort({ createdAt: -1 }).limit(Math.min(parseInt(limit), 100));
    if (skill) jobs = jobs.filter(j => (j.skillsRequired || []).some(s => s.toLowerCase().includes(skill.toLowerCase())));
    return res.json(jobs);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.post('/', authMiddleware, async (req, res) => {
  try {
    const job = await MicroJob.create({ postedBy: req.user._id, ...req.body });
    return res.status(201).json(job);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.get('/internships/list', async (req, res) => {
  try {
    const { limit = 50 } = req.query;
    const rows = await Internship.find({ status: 'open' }).sort({ createdAt: -1 }).limit(Math.min(parseInt(limit), 100));
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.post('/internships', authMiddleware, async (req, res) => {
  try {
    const intern = await Internship.create({ postedBy: req.user._id, ...req.body });
    return res.status(201).json(intern);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.get('/matches/me', authMiddleware, async (req, res) => {
  try {
    const jobs = await MicroJob.find({ status: 'open' }).sort({ createdAt: -1 }).limit(30);
    if (!jobs.length) return res.json([]);

    const student = serializeStudent(req.user);
    const jobPayload = jobs.map(serializeJob);

    let matchesData = [];
    try {
      const data = await aiService.generateJSON(jobMatchPrompt({ studentProfile: student, jobs: jobPayload }), { temperature: 0.3 });
      matchesData = (data?.matches || []);
    } catch {
      // Fallback: heuristic skill overlap
      const skills = new Set((student.skills || []).map(s => s.toLowerCase()));
      const ranked = jobs.map(j => {
        const req = new Set((j.skillsRequired || []).map(s => s.toLowerCase()));
        const overlap = [...skills].filter(s => req.has(s)).length;
        return { job: j, score: Math.min(100, 40 + overlap * 15), reasons: ['heuristic skill overlap'] };
      }).sort((a, b) => b.score - a.score).slice(0, 10);
      return res.json(ranked.map(r => ({ job: r.job, score: r.score, reasons: r.reasons })));
    }

    const byId = Object.fromEntries(jobs.map(j => [j._id.toString(), j]));
    const out = matchesData
      .map(m => ({ job: byId[m.job_id], score: parseFloat(m.score || 0), reasons: m.reasons || [] }))
      .filter(m => m.job)
      .slice(0, 10);
    return res.json(out);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.post('/applications', authMiddleware, async (req, res) => {
  try {
    const { targetType, targetId, proposal, portfolioUrl } = req.body;

    let target;
    if (targetType === 'micro_job') target = await MicroJob.findById(targetId);
    else target = await Internship.findById(targetId);
    if (!target) return res.status(404).json({ detail: 'Opportunity not found' });

    let finalProposal = proposal;
    if (!finalProposal) {
      try {
        const data = await aiService.generateJSON(
          proposalPrompt({ student: serializeStudent(req.user), job: { title: target.title, description: target.description } }),
          { temperature: 0.6 }
        );
        if (data?.proposal) finalProposal = data.proposal;
      } catch {}
    }

    const application = await Application.create({
      userId: req.user._id, targetType, targetId, proposal: finalProposal, portfolioUrl,
    });
    await User.findByIdAndUpdate(req.user._id, { $inc: { xp: 10 } });
    return res.status(201).json(application);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.get('/applications/me', authMiddleware, async (req, res) => {
  try {
    const apps = await Application.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return res.json(apps);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

router.get('/:jobId', async (req, res) => {
  try {
    const job = await MicroJob.findById(req.params.jobId);
    if (!job) return res.status(404).json({ detail: 'Job not found' });
    return res.json(job);
  } catch (err) {
    return res.status(500).json({ detail: err.message });
  }
});

module.exports = router;
