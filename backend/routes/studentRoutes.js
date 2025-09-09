const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const verifyToken = require('../middleware/auth');

// Profile routes
router.get('/profile', verifyToken, studentController.getProfile);
router.put('/profile/update', verifyToken, studentController.updateProfile);

// Other student routes
router.get('/grades', verifyToken, studentController.getGrades);
router.post('/request', verifyToken, studentController.requestDocument);

module.exports = router;
