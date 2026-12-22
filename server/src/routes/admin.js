const express = require('express');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { readDB, writeDB, sanitizeUser, createEmptyChaptersForProject } = require('../store');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// All admin routes require admin role
router.use(authenticate, authorize('admin'));

// System-wide dashboard stats
router.get('/overview', (req, res) => {
  const db = readDB();
  const students = db.users.filter((u) => u.role === 'student');
  const supervisors = db.users.filter((u) => u.role === 'supervisor');
  const approvedProposals = db.projects.filter((p) => p.proposal?.status === 'Approved').length;
  const pendingProposals = db.projects.filter((p) => p.proposal?.status === 'Pending Review').length;
  const approvedChapters = db.chapters.filter((c) => c.status === 'Approved').length;
  const totalChapters = db.chapters.length;
  const completedTasks = db.tasks.filter((t) => t.status === 'Completed').length;
  const totalTasks = db.tasks.length;
  const completedProjects = db.projects.filter((p) => p.status === 'Completed').length;

  res.json({
    metrics: {
      totalUsers: db.users.length,
      totalStudents: students.length,
      totalSupervisors: supervisors.length,
      totalProjects: db.projects.length,
      approvedProposals,
      pendingProposals,
      completedProjects,
      approvedChapters,
      totalChapters,
      completedTasks,
      totalTasks,
      weeklyReportsCount: db.weeklyReports.length
    },
    recentProjects: db.projects.map((p) => ({
      id: p.id,
      title: p.title,
      status: p.status,
      proposalStatus: p.proposal?.status,
      supervisorName: db.users.find((u) => u.id === p.supervisorId)?.name || 'Unassigned',
      studentNames: (p.studentIds || []).map((id) => db.users.find((u) => u.id === id)?.name).filter(Boolean),
      updatedAt: p.updatedAt
    }))
  });
});

// List users
router.get('/users', (req, res) => {
  const db = readDB();
  const { role } = req.query;
  const users = db.users
    .filter((u) => (!role || role === 'all' ? true : u.role === role))
    .map(sanitizeUser);
  res.json({ users });
});

// Create user (student, supervisor, or admin)
router.post('/users', (req, res) => {
  const { name, email, password = 'Password123!', role = 'student', department, regNo, batch, designation, phone } = req.body || {};
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required.' });
  }
  if (!['student', 'supervisor', 'admin'].includes(role)) {
    return res.status(400).json({ error: 'Invalid role.' });
  }

  const db = readDB();
  const normalized = email.trim().toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === normalized)) {
    return res.status(409).json({ error: 'Email is already registered.' });
  }

  const user = {
    id: `usr-${uuidv4().slice(0, 8)}`,
    name: name.trim(),
    email: normalized,
    passwordHash: bcrypt.hashSync(password, 10),
    role,
    department: department?.trim() || 'Department of Computer Science',
    regNo: regNo?.trim() || '',
    batch: role === 'student' ? (batch?.trim() || 'BS CS 2022-2026') : undefined,
    designation: role !== 'student' ? (designation?.trim() || (role === 'supervisor' ? 'Lecturer' : 'FYP Administrator')) : undefined,
    phone: phone?.trim() || '',
    active: true,
    createdAt: new Date().toISOString()
  };

  db.users.push(user);
  writeDB(db);
  res.status(201).json({ user: sanitizeUser(user) });
});

// Update user account / role / active status
router.patch('/users/:id', (req, res) => {
  const db = readDB();
  const user = db.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found.' });

  const fields = ['name', 'department', 'regNo', 'batch', 'designation', 'phone', 'role', 'active'];
  for (const f of fields) {
    if (req.body[f] !== undefined) {
      user[f] = req.body[f];
    }
  }
  if (req.body.newPassword && req.body.newPassword.length >= 6) {
    user.passwordHash = bcrypt.hashSync(req.body.newPassword, 10);
  }

  writeDB(db);
  res.json({ user: sanitizeUser(user) });
});

// Delete user
router.delete('/users/:id', (req, res) => {
  if (req.params.id === req.user.id) {
    return res.status(400).json({ error: 'You cannot delete your own active administrator account.' });
  }
  const db = readDB();
  const idx = db.users.findIndex((u) => u.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'User not found.' });

  db.users.splice(idx, 1);
  // Clean references inside projects
  db.projects.forEach((p) => {
    p.studentIds = (p.studentIds || []).filter((id) => id !== req.params.id);
    if (p.supervisorId === req.params.id) p.supervisorId = null;
  });

  writeDB(db);
  res.json({ deleted: true });
});

// Create new project record
router.post('/projects', (req, res) => {
  const { title, domain = 'Computer Science', session = '2025-2026', studentIds = [], supervisorId = null } = req.body || {};
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Project title is required.' });
  }

  const db = readDB();
  const id = `proj-${uuidv4().slice(0, 8)}`;
  const now = new Date().toISOString();

  const project = {
    id,
    title: title.trim(),
    domain: domain.trim(),
    session: session.trim(),
    studentIds: Array.isArray(studentIds) ? studentIds : [],
    leadStudentId: Array.isArray(studentIds) && studentIds[0] ? studentIds[0] : null,
    supervisorId: supervisorId || null,
    status: 'Proposal Draft',
    proposal: {
      title: title.trim(),
      abstract: '',
      problemStatement: '',
      objectives: [],
      methodology: '',
      technologies: '',
      status: 'Draft',
      submittedAt: null,
      reviewedAt: null,
      reviewerName: null,
      supervisorComment: '',
      attachment: null,
      history: []
    },
    finalReport: {
      status: 'Not Submitted',
      submittedAt: null,
      reviewedAt: null,
      supervisorComment: '',
      notes: '',
      attachment: null
    },
    createdAt: now,
    updatedAt: now
  };

  db.projects.push(project);
  db.chapters.push(...createEmptyChaptersForProject(id));
  writeDB(db);
  res.status(201).json({ project });
});

// Update project record & assign supervisor / students
router.patch('/projects/:id', (req, res) => {
  const db = readDB();
  const project = db.projects.find((p) => p.id === req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found.' });

  const { title, domain, session, supervisorId, studentIds, status } = req.body || {};
  if (title !== undefined) project.title = title.trim();
  if (domain !== undefined) project.domain = domain.trim();
  if (session !== undefined) project.session = session.trim();
  if (supervisorId !== undefined) project.supervisorId = supervisorId || null;
  if (Array.isArray(studentIds)) project.studentIds = studentIds;
  if (status !== undefined) project.status = status;
  project.updatedAt = new Date().toISOString();

  writeDB(db);
  res.json({ project });
});

// Delete project and related records
router.delete('/projects/:id', (req, res) => {
  const db = readDB();
  const idx = db.projects.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Project not found.' });

  const id = req.params.id;
  db.projects.splice(idx, 1);
  db.tasks = db.tasks.filter((t) => t.projectId !== id);
  db.weeklyReports = db.weeklyReports.filter((r) => r.projectId !== id);
  db.chapters = db.chapters.filter((c) => c.projectId !== id);

  writeDB(db);
  res.json({ deleted: true });
});

// Export FYP records as CSV
router.get('/export/projects.csv', (req, res) => {
  const db = readDB();
  const header = ['Project ID', 'Title', 'Domain', 'Session', 'Status', 'Proposal Status', 'Final Report Status', 'Students', 'Supervisor', 'Tasks Completed', 'Chapters Approved'];
  const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

  const rows = db.projects.map((p) => {
    const students = (p.studentIds || []).map((id) => db.users.find((u) => u.id === id)?.name).filter(Boolean).join('; ');
    const supervisor = db.users.find((u) => u.id === p.supervisorId)?.name || 'Unassigned';
    const tasks = db.tasks.filter((t) => t.projectId === p.id);
    const doneTasks = tasks.filter((t) => t.status === 'Completed').length;
    const chs = db.chapters.filter((c) => c.projectId === p.id);
    const doneChs = chs.filter((c) => c.status === 'Approved').length;
    return [
      p.id,
      p.title,
      p.domain,
      p.session,
      p.status,
      p.proposal?.status || 'Draft',
      p.finalReport?.status || 'Not Submitted',
      students,
      supervisor,
      `${doneTasks}/${tasks.length}`,
      `${doneChs}/${chs.length}`
    ].map(escape).join(',');
  });

  const csv = [header.join(','), ...rows].join('\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="fyp-records.csv"');
  return res.send(csv);
});

module.exports = router;
