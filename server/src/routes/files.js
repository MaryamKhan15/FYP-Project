const express = require('express');
const fs = require('fs');
const path = require('path');
const { UPLOAD_DIR } = require('../store');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Serve uploaded files safely (prevents directory traversal)
router.get('/:storedName', authenticate, (req, res) => {
  const safeName = path.basename(req.params.storedName);
  const fullPath = path.join(UPLOAD_DIR, safeName);

  if (!fullPath.startsWith(UPLOAD_DIR) || !fs.existsSync(fullPath)) {
    return res.status(404).json({ error: 'File not found.' });
  }

  const downloadName = req.query.name ? path.basename(String(req.query.name)) : safeName;
  return res.download(fullPath, downloadName);
});

module.exports = router;
