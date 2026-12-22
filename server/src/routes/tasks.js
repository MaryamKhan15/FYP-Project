const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readDB, writeDB } = require('../store');
const { authenticate, authorize, canAccessProject } = require('../middleware/auth');

const router = express.Router();

// Get tasks for a project
router.get('/project/:projectId', authenticate, (req, res) => {
  const db = readDB();
  const project = db.projects.find((p) => p.id === req.params.projectId);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  if (!canAccessProject(req.user, project)) {
    return res.status(403).json({ error: 'Access denied.' });
  }
  const tasks = db.tasks
    .filter((t) => t.projectId === project.id)
    .sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'));
  return res.json({ tasks });
});

// Create a task / milestone
router.post('/project/:projectId', authenticate, authorize('supervisor', 'admin', 'student'), (req, res) => {
  const db = readDB();
  const project = db.projects.find((p) => p.id === req.params.projectId);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  if (!canAccessProject(req.user, project)) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  const { title, description = '', weekLabel = '', deliverable = '', dueDate = '', priority = 'Medium', assignee = 'All Members', status = 'To Do' } = req.body || {};
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Task title is required.' });
  }

  const task = {
    id: `tsk-${uuidv4().slice(0, 8)}`,
    projectId: project.id,
    title: title.trim(),
    description: description.trim(),
    weekLabel: weekLabel.trim(),
    deliverable: deliverable.trim(),
    dueDate,
    priority: ['High', 'Medium', 'Low'].includes(priority) ? priority : 'Medium',
    assignee: assignee.trim() || 'All Members',
    status: ['To Do', 'In Progress', 'Completed'].includes(status) ? status : 'To Do',
    source: req.user.role === 'supervisor' ? 'Supervisor' : req.user.role === 'admin' ? 'Admin' : 'Student',
    createdAt: new Date().toISOString()
  };

  db.tasks.push(task);
  project.updatedAt = new Date().toISOString();
  writeDB(db);
  return res.status(201).json({ task });
});

// Bulk import AI-suggested milestones into project tasks
router.post('/project/:projectId/bulk', authenticate, authorize('supervisor', 'admin', 'student'), (req, res) => {
  const { milestones = [] } = req.body || {};
  if (!Array.isArray(milestones) || milestones.length === 0) {
    return res.status(400).json({ error: 'Provide at least one milestone to import.' });
  }

  const db = readDB();
  const project = db.projects.find((p) => p.id === req.params.projectId);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  if (!canAccessProject(req.user, project)) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  const now = new Date().toISOString();
  const created = milestones.map((m) => ({
    id: `tsk-${uuidv4().slice(0, 8)}`,
    projectId: project.id,
    title: String(m.title || 'Milestone').trim(),
    description: String(m.description || '').trim(),
    weekLabel: String(m.weekLabel || '').trim(),
    deliverable: String(m.deliverable || '').trim(),
    dueDate: m.dueDate || '',
    priority: ['High', 'Medium', 'Low'].includes(m.priority) ? m.priority : 'Medium',
    assignee: 'All Members',
    status: 'To Do',
    source: 'AI Suggested',
    createdAt: now
  }));

  db.tasks.push(...created);
  project.updatedAt = now;
  writeDB(db);
  return res.status(201).json({ tasks: created });
});

// Update task details or status
router.patch('/:taskId', authenticate, (req, res) => {
  const db = readDB();
  const task = db.tasks.find((t) => t.id === req.params.taskId);
  if (!task) return res.status(404).json({ error: 'Task not found.' });

  const project = db.projects.find((p) => p.id === task.projectId);
  if (!canAccessProject(req.user, project)) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  const allowed = ['title', 'description', 'weekLabel', 'deliverable', 'dueDate', 'priority', 'assignee', 'status'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      task[key] = typeof req.body[key] === 'string' ? req.body[key].trim() : req.body[key];
    }
  }
  task.updatedAt = new Date().toISOString();
  if (project) project.updatedAt = task.updatedAt;

  writeDB(db);
  return res.json({ task });
});

// Delete task (supervisor/admin)
router.delete('/:taskId', authenticate, authorize('supervisor', 'admin', 'student'), (req, res) => {
  const db = readDB();
  const idx = db.tasks.findIndex((t) => t.id === req.params.taskId);
  if (idx === -1) return res.status(404).json({ error: 'Task not found.' });

  const task = db.tasks[idx];
  const project = db.projects.find((p) => p.id === task.projectId);
  if (!canAccessProject(req.user, project)) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  db.tasks.splice(idx, 1);
  writeDB(db);
  return res.json({ deleted: true, id: task.id });
});

module.exports = router;
