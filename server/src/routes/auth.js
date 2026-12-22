const express = require('express');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { readDB, writeDB, sanitizeUser, createEmptyChaptersForProject } = require('../store');
const { signToken, authenticate } = require('../middleware/auth');

const router = express.Router();

// Demo accounts helper (exposes non-sensitive public labels for quick testing)
router.get('/demo-accounts', (req, res) => {
  res.json({
    passwordHint: 'Password123!',
    accounts: [
      { role: 'student', name: 'Maryam Khan', email: 'maryam.khan@saggcc.edu.pk', detail: 'BS CS • Smart FYP Group' },
      { role: 'supervisor', name: 'Prof. Ayesha Siddiqui', email: 'ayesha.siddiqui@saggcc.edu.pk', detail: 'Assistant Professor • CS' },
      { role: 'admin', name: 'Dr. Sadia Afridi', email: 'admin@saggcc.edu.pk', detail: 'FYP Coordinator • Admin' }
    ]
  });
});

// Register new account
router.post('/register', (req, res) => {
  const { name, email, password, role = 'student', department, batch, regNo, phone, groupMembers } = req.body || {};

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
  }
  // Self-registration only allows student or supervisor; admins are provisioned by existing admins
  const assignedRole = role === 'supervisor' ? 'supervisor' : 'student';

  const db = readDB();
  const normalizedEmail = email.trim().toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const newUser = {
    id: `usr-${uuidv4().slice(0, 8)}`,
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: bcrypt.hashSync(password, 10),
    role: assignedRole,
    department: department?.trim() || 'Department of Computer Science',
    batch: assignedRole === 'student' ? (batch?.trim() || 'BS CS 2022-2026') : undefined,
    designation: assignedRole === 'supervisor' ? 'Lecturer' : undefined,
    regNo: regNo?.trim() || (assignedRole === 'student' ? `SBBWU-CS-${Math.floor(2300 + Math.random() * 600)}` : `FAC-${Math.floor(200 + Math.random() * 99)}`),
    phone: phone?.trim() || '',
    groupMembers: Array.isArray(groupMembers) && groupMembers.length > 0 ? groupMembers : [name.trim()],
    active: true,
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);

  // Auto-create an empty FYP project record for new students so their dashboard works right away
  if (assignedRole === 'student') {
    const projectId = `proj-${uuidv4().slice(0, 8)}`;
    const now = new Date().toISOString();
    const firstSupervisor = db.users.find((u) => u.role === 'supervisor' && u.active !== false);
    db.projects.push({
      id: projectId,
      title: 'Untitled FYP Proposal',
      domain: 'Computer Science',
      session: '2025-2026',
      studentIds: [newUser.id],
      leadStudentId: newUser.id,
      supervisorId: firstSupervisor ? firstSupervisor.id : null,
      status: 'Proposal Draft',
      proposal: {
        title: '',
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
    });
    db.chapters.push(...createEmptyChaptersForProject(projectId));
  }

  writeDB(db);
  const token = signToken(newUser);
  return res.status(201).json({ token, user: sanitizeUser(newUser) });
});

// Login
router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const db = readDB();
  const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  if (user.active === false) {
    return res.status(403).json({ error: 'Your account is currently deactivated. Contact the FYP administrator.' });
  }

  const token = signToken(user);
  return res.json({ token, user: sanitizeUser(user) });
});

// Current session user
router.get('/me', authenticate, (req, res) => {
  res.json({ user: req.user });
});

// List supervisors (useful for students/admin dropdowns)
router.get('/supervisors', authenticate, (req, res) => {
  const db = readDB();
  const supervisors = db.users
    .filter((u) => u.role === 'supervisor' && u.active !== false)
    .map(sanitizeUser);
  res.json({ supervisors });
});

module.exports = router;
