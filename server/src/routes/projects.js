const express = require('express');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { readDB, writeDB, sanitizeUser, UPLOAD_DIR } = require('../store');
const { authenticate, authorize, canAccessProject } = require('../middleware/auth');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `file-${uuidv4()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.doc', '.docx', '.txt', '.md', '.png', '.jpg', '.jpeg'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowed.includes(ext)) {
      return cb(new Error('Unsupported file type. Allowed: PDF, DOC, DOCX, TXT, MD, PNG, JPG.'));
    }
    return cb(null, true);
  }
});

function enrichProject(project, db) {
  const students = (project.studentIds || [])
    .map((id) => sanitizeUser(db.users.find((u) => u.id === id)))
    .filter(Boolean);
  const supervisor = sanitizeUser(db.users.find((u) => u.id === project.supervisorId));
  const projectTasks = db.tasks.filter((t) => t.projectId === project.id);
  const projectReports = db.weeklyReports.filter((r) => r.projectId === project.id);
  const projectChapters = db.chapters
    .filter((c) => c.projectId === project.id)
    .sort((a, b) => a.order - b.order);

  const completedTasks = projectTasks.filter((t) => t.status === 'Completed').length;
  const approvedChapters = projectChapters.filter((c) => c.status === 'Approved').length;
  const pendingChapters = projectChapters.filter((c) => c.status === 'Pending Review').length;
  const correctionsChapters = projectChapters.filter((c) => c.status === 'Corrections Requested').length;

  // Overall progress: 50% tasks + 40% chapters + 10% proposal approval
  const taskScore = projectTasks.length > 0 ? (completedTasks / projectTasks.length) * 50 : 0;
  const chapterScore = projectChapters.length > 0 ? (approvedChapters / projectChapters.length) * 40 : 0;
  const proposalScore = project.proposal?.status === 'Approved' ? 10 : 0;
  const progressPercent = Math.round(taskScore + chapterScore + proposalScore);

  return {
    ...project,
    students,
    supervisor,
    stats: {
      totalTasks: projectTasks.length,
      completedTasks,
      inProgressTasks: projectTasks.filter((t) => t.status === 'In Progress').length,
      weeklyReportsCount: projectReports.length,
      totalChapters: projectChapters.length,
      approvedChapters,
      pendingChapters,
      correctionsChapters,
      submittedChapters: projectChapters.filter((c) => (c.versions || []).length > 0).length,
      progressPercent
    }
  };
}

// List projects scoped to current user's role
router.get('/', authenticate, (req, res) => {
  const db = readDB();
  let projects = db.projects;

  if (req.user.role === 'student') {
    projects = projects.filter((p) => (p.studentIds || []).includes(req.user.id));
  } else if (req.user.role === 'supervisor') {
    projects = projects.filter((p) => p.supervisorId === req.user.id);
  }

  return res.json({ projects: projects.map((p) => enrichProject(p, db)) });
});

// Get single project detail
router.get('/:id', authenticate, (req, res) => {
  const db = readDB();
  const project = db.projects.find((p) => p.id === req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  if (!canAccessProject(req.user, project)) {
    return res.status(403).json({ error: 'Access denied to this project.' });
  }
  return res.json({ project: enrichProject(project, db) });
});

// Student submits or updates proposal (with optional attachment)
router.put('/:id/proposal', authenticate, authorize('student', 'admin'), upload.single('attachment'), (req, res) => {
  const db = readDB();
  const project = db.projects.find((p) => p.id === req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  if (!canAccessProject(req.user, project)) {
    return res.status(403).json({ error: 'Access denied to this project.' });
  }

  const {
    title,
    domain,
    abstract,
    problemStatement,
    objectives,
    methodology,
    technologies,
    supervisorId,
    submitAction = 'submit'
  } = req.body || {};

  let parsedObjectives = project.proposal.objectives || [];
  if (typeof objectives === 'string') {
    try {
      const maybe = JSON.parse(objectives);
      parsedObjectives = Array.isArray(maybe) ? maybe : objectives.split('\n').map((s) => s.trim()).filter(Boolean);
    } catch {
      parsedObjectives = objectives.split('\n').map((s) => s.trim()).filter(Boolean);
    }
  } else if (Array.isArray(objectives)) {
    parsedObjectives = objectives.map((s) => String(s).trim()).filter(Boolean);
  }

  const now = new Date().toISOString();
  if (title && title.trim()) {
    project.title = title.trim();
    project.proposal.title = title.trim();
  }
  if (domain) project.domain = domain.trim();
  if (abstract !== undefined) project.proposal.abstract = abstract.trim();
  if (problemStatement !== undefined) project.proposal.problemStatement = problemStatement.trim();
  project.proposal.objectives = parsedObjectives;
  if (methodology !== undefined) project.proposal.methodology = methodology.trim();
  if (technologies !== undefined) project.proposal.technologies = technologies.trim();

  if (supervisorId && db.users.some((u) => u.id === supervisorId && u.role === 'supervisor')) {
    project.supervisorId = supervisorId;
  }

  if (req.file) {
    project.proposal.attachment = {
      originalName: req.file.originalname,
      storedName: req.file.filename,
      mimeType: req.file.mimetype,
      size: req.file.size,
      uploadedAt: now
    };
  }

  if (submitAction === 'submit') {
    if (!project.proposal.title || !project.proposal.abstract) {
      return res.status(400).json({ error: 'Proposal title and abstract are required before submission.' });
    }
    project.proposal.status = 'Pending Review';
    project.proposal.submittedAt = now;
    project.status = 'Proposal Review';
    project.proposal.history = project.proposal.history || [];
    project.proposal.history.push({
      status: 'Pending Review',
      note: 'Proposal submitted / resubmitted for supervisor review.',
      by: req.user.name,
      at: now
    });
  } else {
    if (project.proposal.status === 'Not Submitted') project.proposal.status = 'Draft';
  }

  project.updatedAt = now;
  writeDB(db);
  return res.json({ project: enrichProject(project, db) });
});

// Supervisor reviews proposal (Approve / Reject / Revision Requested)
router.post('/:id/proposal/review', authenticate, authorize('supervisor', 'admin'), (req, res) => {
  const { decision, comment = '' } = req.body || {};
  const validDecisions = ['Approved', 'Rejected', 'Revision Requested'];
  if (!validDecisions.includes(decision)) {
    return res.status(400).json({ error: 'Decision must be Approved, Rejected, or Revision Requested.' });
  }

  const db = readDB();
  const project = db.projects.find((p) => p.id === req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  if (!canAccessProject(req.user, project)) {
    return res.status(403).json({ error: 'Access denied to this project.' });
  }

  const now = new Date().toISOString();
  project.proposal.status = decision;
  project.proposal.supervisorComment = comment.trim();
  project.proposal.reviewedAt = now;
  project.proposal.reviewerName = req.user.name;
  project.proposal.history = project.proposal.history || [];
  project.proposal.history.push({
    status: decision,
    note: comment.trim() || `Proposal marked as ${decision}.`,
    by: req.user.name,
    at: now
  });

  if (decision === 'Approved') project.status = 'In Progress';
  if (decision === 'Revision Requested') project.status = 'Revision Required';
  if (decision === 'Rejected') project.status = 'Rejected';

  project.updatedAt = now;
  writeDB(db);
  return res.json({ project: enrichProject(project, db) });
});

// Student submits final thesis / project report
router.post('/:id/final-report', authenticate, authorize('student', 'admin'), upload.single('attachment'), (req, res) => {
  const db = readDB();
  const project = db.projects.find((p) => p.id === req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  if (!canAccessProject(req.user, project)) {
    return res.status(403).json({ error: 'Access denied to this project.' });
  }

  if (!req.file && !project.finalReport?.attachment) {
    return res.status(400).json({ error: 'Please attach the final thesis or project report document.' });
  }

  const now = new Date().toISOString();
  project.finalReport = {
    ...project.finalReport,
    status: 'Pending Review',
    notes: (req.body?.notes || '').trim(),
    submittedAt: now,
    submittedBy: req.user.name,
    attachment: req.file
      ? {
          originalName: req.file.originalname,
          storedName: req.file.filename,
          mimeType: req.file.mimetype,
          size: req.file.size,
          uploadedAt: now
        }
      : project.finalReport.attachment
  };
  project.status = 'Final Review';
  project.updatedAt = now;

  writeDB(db);
  return res.json({ project: enrichProject(project, db) });
});

// Supervisor reviews final thesis / project report
router.post('/:id/final-report/review', authenticate, authorize('supervisor', 'admin'), (req, res) => {
  const { status, comment = '' } = req.body || {};
  const valid = ['Approved', 'Corrections Requested', 'Rejected'];
  if (!valid.includes(status)) {
    return res.status(400).json({ error: 'Status must be Approved, Corrections Requested, or Rejected.' });
  }

  const db = readDB();
  const project = db.projects.find((p) => p.id === req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  if (!canAccessProject(req.user, project)) {
    return res.status(403).json({ error: 'Access denied to this project.' });
  }

  const now = new Date().toISOString();
  project.finalReport = {
    ...project.finalReport,
    status,
    supervisorComment: comment.trim(),
    reviewedAt: now,
    reviewerName: req.user.name
  };

  if (status === 'Approved') project.status = 'Completed';
  if (status === 'Corrections Requested') project.status = 'Final Corrections';
  project.updatedAt = now;

  writeDB(db);
  return res.json({ project: enrichProject(project, db) });
});

module.exports = router;
