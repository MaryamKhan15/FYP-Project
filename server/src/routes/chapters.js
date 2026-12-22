const express = require('express');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { readDB, writeDB, THESIS_CHAPTERS, createEmptyChaptersForProject, UPLOAD_DIR } = require('../store');
const { authenticate, authorize, canAccessProject } = require('../middleware/auth');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `chapter-${uuidv4()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.doc', '.docx', '.txt', '.md'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowed.includes(ext)) {
      return cb(new Error('Unsupported chapter file type. Allowed: PDF, DOC, DOCX, TXT, MD.'));
    }
    return cb(null, true);
  }
});

// List all 5 thesis chapters for a project
router.get('/project/:projectId', authenticate, (req, res) => {
  const db = readDB();
  const project = db.projects.find((p) => p.id === req.params.projectId);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  if (!canAccessProject(req.user, project)) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  let chapters = db.chapters.filter((c) => c.projectId === project.id);
  if (chapters.length === 0) {
    chapters = createEmptyChaptersForProject(project.id);
    db.chapters.push(...chapters);
    writeDB(db);
  }

  const enriched = chapters
    .sort((a, b) => a.order - b.order)
    .map((ch) => {
      const meta = THESIS_CHAPTERS.find((m) => m.key === ch.key);
      return { ...ch, description: meta?.description || '' };
    });

  return res.json({ chapters: enriched });
});

// Upload a new version of a thesis chapter
router.post('/:chapterId/versions', authenticate, authorize('student', 'admin'), upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Please select a chapter document file to upload.' });
  }

  const db = readDB();
  const chapter = db.chapters.find((c) => c.id === req.params.chapterId);
  if (!chapter) return res.status(404).json({ error: 'Chapter not found.' });

  const project = db.projects.find((p) => p.id === chapter.projectId);
  if (!canAccessProject(req.user, project)) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  const now = new Date().toISOString();
  const nextVersion = (chapter.versions?.length || 0) + 1;
  const version = {
    versionNumber: nextVersion,
    originalName: req.file.originalname,
    storedName: req.file.filename,
    mimeType: req.file.mimetype,
    size: req.file.size,
    notes: (req.body?.notes || '').trim() || `Version ${nextVersion} uploaded.`,
    uploadedBy: req.user.name,
    uploadedAt: now
  };

  chapter.versions = chapter.versions || [];
  chapter.versions.push(version);
  chapter.status = 'Pending Review';
  chapter.updatedAt = now;
  if (project) project.updatedAt = now;

  writeDB(db);
  return res.status(201).json({ chapter, version });
});

// Supervisor reviews a chapter (add comment + optionally set status)
router.post('/:chapterId/review', authenticate, authorize('supervisor', 'admin'), (req, res) => {
  const { status, comment = '' } = req.body || {};
  const validStatuses = ['Pending Review', 'Corrections Requested', 'Approved'];
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid chapter review status.' });
  }
  if (!comment.trim() && !status) {
    return res.status(400).json({ error: 'Please provide a comment or review status.' });
  }

  const db = readDB();
  const chapter = db.chapters.find((c) => c.id === req.params.chapterId);
  if (!chapter) return res.status(404).json({ error: 'Chapter not found.' });

  const project = db.projects.find((p) => p.id === chapter.projectId);
  if (!canAccessProject(req.user, project)) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  const now = new Date().toISOString();
  const latestVersion = chapter.versions?.length > 0 ? chapter.versions[chapter.versions.length - 1].versionNumber : null;

  if (status) chapter.status = status;

  const entry = {
    id: `chc-${uuidv4().slice(0, 8)}`,
    authorId: req.user.id,
    authorName: req.user.name,
    authorRole: req.user.role,
    text: comment.trim() || `Marked chapter status as "${status}".`,
    action: status || 'Comment',
    versionNumber: latestVersion,
    createdAt: now
  };

  chapter.comments = chapter.comments || [];
  chapter.comments.push(entry);
  chapter.updatedAt = now;
  if (project) project.updatedAt = now;

  writeDB(db);
  return res.json({ chapter, comment: entry });
});

// Student replies with a comment on a chapter thread
router.post('/:chapterId/comments', authenticate, (req, res) => {
  const { text } = req.body || {};
  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'Comment text is required.' });
  }

  const db = readDB();
  const chapter = db.chapters.find((c) => c.id === req.params.chapterId);
  if (!chapter) return res.status(404).json({ error: 'Chapter not found.' });

  const project = db.projects.find((p) => p.id === chapter.projectId);
  if (!canAccessProject(req.user, project)) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  const now = new Date().toISOString();
  const entry = {
    id: `chc-${uuidv4().slice(0, 8)}`,
    authorId: req.user.id,
    authorName: req.user.name,
    authorRole: req.user.role,
    text: text.trim(),
    action: 'Note',
    versionNumber: chapter.versions?.length || null,
    createdAt: now
  };

  chapter.comments = chapter.comments || [];
  chapter.comments.push(entry);
  chapter.updatedAt = now;
  writeDB(db);
  return res.status(201).json({ chapter, comment: entry });
});

module.exports = router;
