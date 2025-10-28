const express = require('express');
const router = express.Router();
const { authenticate } = require('../middlewares/auth');
const studentController = require('../controllers/studentController');

// Terms and grades for the authenticated student
router.get('/terms', authenticate, studentController.getTerms);
router.get('/grades/:termId', authenticate, studentController.getGradesByTerm);

module.exports = router;
