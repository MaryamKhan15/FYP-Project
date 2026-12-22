require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { ensureDirs, readDB } = require('./store');
const { getProviderInfo } = require('./services/aiService');

const authRoutes = require('./routes/auth');
const projectRoutes = require('./routes/projects');
const taskRoutes = require('./routes/tasks');
const progressRoutes = require('./routes/progress');
const chapterRoutes = require('./routes/chapters');
const aiRoutes = require('./routes/ai');
const adminRoutes = require('./routes/admin');
const fileRoutes = require('./routes/files');

ensureDirs();
readDB(); // Initializes seed data on first startup

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors({
  origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true,
  credentials: true
}));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'Smart FYP Management & Progress Tracking API',
    ai: getProviderInfo(),
    timestamp: new Date().toISOString()
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/chapters', chapterRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/files', fileRoutes);

// Global error handler (including multer upload errors)
app.use((err, req, res, next) => {
  console.error('[API Error]', err.message);
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'File is too large. Maximum allowed size is 25 MB.' });
  }
  return res.status(err.status || 400).json({ error: err.message || 'An unexpected server error occurred.' });
});

app.use((req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

app.listen(PORT, () => {
  console.log(`Smart FYP API running on http://localhost:${PORT}`);
});
