const express = require('express');
const router = express.Router();
const academicController = require('../controllers/academicController');
const { authenticate, authorize } = require('../middlewares/auth');

// CRUD routes for academic records (admin and teacher can access)
router.get('/', authenticate, authorize(['admin', 'teacher']), academicController.getAllAcademics);
router.post('/', authenticate, authorize(['admin', 'teacher']), academicController.createAcademic);
router.get('/:id', authenticate, authorize(['admin', 'teacher']), academicController.getAcademicById);
router.put('/:id', authenticate, authorize(['admin', 'teacher']), academicController.updateAcademic);
router.delete('/:id', authenticate, authorize(['admin', 'teacher']), academicController.deleteAcademic);

module.exports = router;
