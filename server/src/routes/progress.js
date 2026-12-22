const express = require('express');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { readDB, writeDB, UPLOAD_DIR } = require('../store');
const { authenticate, canAccessProject } = require('../middleware/auth');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `progress-${uuidv4()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }
});

// Get weekly progress reports for a project
router.get('/project/:projectId', authenticate, (req, res) => {
  const db = readDB();
  const project = db.projects.find((p) => p.id === req.params.projectId);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  if (!canAccessProject(req.user, project)) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  const reports = db.weeklyReports
    .filter((r) => r.projectId === project.id)
    .sort((a, b) => (b.weekNumber || 0) - (a.weekNumber || 0));
  return res.json({ reports });
});

// Submit a weekly progress update
router.post('/project/:projectId', authenticate, upload.single('attachment'), (req, res) => {
  const db = readDB();
  const project = db.projects.find((p) => p.id === req.params.projectId);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  if (!canAccessProject(req.user, project)) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  const { weekNumber, title, summary, accomplishments = '', nextSteps = '', blockers = '' } = req.body || {};
  if (!title || !summary) {
    return res.status(400).json({ error: 'Title and progress summary are required.' });
  }

  const existing = db.weeklyReports.filter((r) => r.projectId === project.id);
  const computedWeek = Number(weekNumber) || (existing.length > 0 ? Math.max(...existing.map((r) => r.weekNumber || 0)) + 1 : 1);
  const now = new Date().toISOString();

  const report = {
    id: `wr-${uuidv4().slice(0, 8)}`,
    projectId: project.id,
    weekNumber: computedWeek,
    title: title.trim(),
    summary: summary.trim(),
    accomplishments: accomplishments.trim(),
    nextSteps: nextSteps.trim(),
    blockers: blockers.trim(),
    submittedBy: req.user.name,
    submittedAt: now,
    attachment: req.file
      ? {
          originalName: req.file.originalname,
          storedName: req.file.filename,
          mimeType: req.file.mimetype,
          size: req.file.size,
          uploadedAt: now
        }
      : null,
    comments: []
  };

  db.weeklyReports.push(report);
  project.updatedAt = now;
  writeDB(db);
  return res.status(201).json({ report });
});

// Add comment / feedback to a weekly report
router.post('/:reportId/comments', authenticate, (req, res) => {
  const { text } = req.body || {};
  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'Comment text cannot be empty.' });
  }

  const db = readDB();
  const report = db.weeklyReports.find((r) => r.id === req.params.reportId);
  if (!report) return res.status(404).json({ error: 'Weekly report not found.' });

  const project = db.projects.find((p) => p.id === report.projectId);
  if (!canAccessProject(req.user, project)) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  const comment = {
    id: `c-${uuidv4().slice(0, 8)}`,
    authorId: req.user.id,
    authorName: req.user.name,
    authorRole: req.user.role,
    text: text.trim(),
    createdAt: new Date().toISOString()
  };

  report.comments = report.comments || [];
  report.comments.push(comment);
  writeDB(db);
  return res.status(201).json({ report, comment });
});

module.exports = router;
