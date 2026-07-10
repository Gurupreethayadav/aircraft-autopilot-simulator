// backend/src/routes/api.js
const express = require('express');
const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Autopilot Simulator Backend Running' });
});

module.exports = router;