const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const verifyToken = require('../middleware/auth');

router.get('/profile', verifyToken, studentController.getProfile);
router.get('/grades', verifyToken, studentController.getGrades);
router.post('/request', verifyToken, studentController.requestDocument);

module.exports = router;
