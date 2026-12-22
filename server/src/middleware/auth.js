const jwt = require('jsonwebtoken');
const { readDB, sanitizeUser } = require('../store');

const JWT_SECRET = process.env.JWT_SECRET || 'smart-fyp-dev-secret-change-in-production';

function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role, email: user.email },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const db = readDB();
    const user = db.users.find((u) => u.id === payload.id);
    if (!user) {
      return res.status(401).json({ error: 'User account not found.' });
    }
    if (user.active === false) {
      return res.status(403).json({ error: 'Account has been deactivated by administrator.' });
    }
    req.user = sanitizeUser(user);
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired session token.' });
  }
}

function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'You do not have permission to perform this action.' });
    }
    return next();
  };
}

function canAccessProject(user, project) {
  if (!user || !project) return false;
  if (user.role === 'admin') return true;
  if (user.role === 'supervisor') return project.supervisorId === user.id;
  if (user.role === 'student') return (project.studentIds || []).includes(user.id);
  return false;
}

module.exports = {
  JWT_SECRET,
  signToken,
  authenticate,
  authorize,
  canAccessProject
};
