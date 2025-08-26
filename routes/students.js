const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { authenticate, authorize } = require('../middlewares/auth');

// CRUD routes for students (admin and teacher can access)
router.get('/', authenticate, authorize(['admin', 'teacher']), studentController.getAllStudents);
router.post('/', authenticate, authorize(['admin', 'teacher']), studentController.createStudent);
router.get('/:id', authenticate, authorize(['admin', 'teacher']), studentController.getStudentById);
router.put('/:id', authenticate, authorize(['admin', 'teacher']), studentController.updateStudent);
router.delete('/:id', authenticate, authorize(['admin', 'teacher']), studentController.deleteStudent);

module.exports = router;
