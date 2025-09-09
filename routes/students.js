const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const importExportController = require('../controllers/importExportController');
const { authenticate, authorize } = require('../middlewares/auth');

// Student profile routes (accessible by the student)
router.get('/profile', authenticate, studentController.getProfile);
router.put('/profile/update', authenticate, studentController.updateProfile);

// CRUD routes for students (admin and teacher can access)
router.get('/', authenticate, authorize(['admin', 'teacher']), studentController.getAllStudents);
router.post('/', authenticate, authorize(['admin', 'teacher']), studentController.createStudent);
router.get('/:id', authenticate, authorize(['admin', 'teacher']), studentController.getStudentById);
router.put('/:id', authenticate, authorize(['admin', 'teacher']), studentController.updateStudent);
router.delete('/:id', authenticate, studentController.deleteStudent);

// Import/Export routes
router.get('/template', authenticate, importExportController.downloadTemplate);
router.post('/import', authenticate, importExportController.importStudents);
router.get('/export', authenticate, importExportController.exportStudents);

module.exports = router;
