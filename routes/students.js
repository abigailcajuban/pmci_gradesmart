const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { authenticate, authorize } = require('../middlewares/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure avatar upload directory exists
const avatarsDir = path.join(__dirname, '..', 'public', 'uploads', 'avatars');
if (!fs.existsSync(avatarsDir)) {
	fs.mkdirSync(avatarsDir, { recursive: true });
}

const storage = multer.diskStorage({
	destination: function (req, file, cb) {
		cb(null, avatarsDir);
	},
	filename: function (req, file, cb) {
		const ext = path.extname(file.originalname).toLowerCase();
		const filename = `user-${req.user.id}${ext}`;
		cb(null, filename);
	}
});

const upload = multer({ storage });

// Student profile routes (accessible by the student)
router.get('/profile', authenticate, studentController.getProfile);
router.put('/profile/update', authenticate, studentController.updateProfile);
router.post('/profile/avatar', authenticate, upload.single('avatar'), studentController.uploadAvatar);

// CRUD routes for students (admin and teacher can access)
router.get('/', authenticate, authorize(['admin', 'teacher']), studentController.getAllStudents);
router.post('/', authenticate, authorize(['admin', 'teacher']), studentController.createStudent);
router.get('/:id', authenticate, authorize(['admin', 'teacher']), studentController.getStudentById);
router.put('/:id', authenticate, authorize(['admin', 'teacher']), studentController.updateStudent);
router.delete('/:id', authenticate, studentController.deleteStudent);

// Import/Export routes
// Import/Export endpoints removed per request

module.exports = router;
