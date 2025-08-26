const express = require('express');
const router = express.Router();
const teacherController = require('../controllers/teacherController');
const { authenticate, authorize } = require('../middlewares/auth');

// CRUD routes for teachers (admin only)
router.get('/', authenticate, authorize(['admin']), teacherController.getAllTeachers);
router.post('/', authenticate, authorize(['admin']), teacherController.createTeacher);
router.get('/:id', authenticate, authorize(['admin']), teacherController.getTeacherById);
router.put('/:id', authenticate, authorize(['admin']), teacherController.updateTeacher);
router.delete('/:id', authenticate, authorize(['admin']), teacherController.deleteTeacher);

module.exports = router;
