const express = require('express');
const { authenticate } = require('../middleware/auth');
const { getProviderInfo, improveProposalText, suggestMilestones } = require('../services/aiService');

const router = express.Router();

// Check active AI provider (live Gemini/OpenAI vs built-in academic assistant)
router.get('/status', authenticate, (req, res) => {
  res.json(getProviderInfo());
});

// Improve proposal wording / clarity
router.post('/improve-proposal', authenticate, async (req, res) => {
  const { text, section = 'abstract', tone = 'academic' } = req.body || {};
  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'Please paste proposal text to analyze and refine.' });
  }
  if (text.length > 6000) {
    return res.status(400).json({ error: 'Text exceeds 6,000 characters. Please refine one section at a time.' });
  }

  try {
    const result = await improveProposalText({ text, section, tone });
    return res.json(result);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to generate wording suggestions.' });
  }
});

// Suggest initial tasks and milestones roadmap
router.post('/suggest-milestones', authenticate, async (req, res) => {
  const { title, description = '', technologies = '', weeks = 10 } = req.body || {};
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Project title is required to generate milestone suggestions.' });
  }

  try {
    const result = await suggestMilestones({ title, description, technologies, weeks });
    return res.json(result);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to generate milestone plan.' });
  }
});

module.exports = router;
