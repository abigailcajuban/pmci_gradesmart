const express = require('express');
const router = express.Router();
// Assignment feature removed — keep routes but return 410
router.use((req, res) => res.status(410).json({ error: 'Teacher assignment feature removed' }));
module.exports = router;
