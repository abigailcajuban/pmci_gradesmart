const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middlewares/auth');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const User = require('../models/User');

// Get logged-in teacher's classes (grade level and section)
router.get('/teacher/classes', authenticate, authorize(['teacher']), async (req, res) => {
    try {
        const teacher = await Teacher.findOne({
            where: { userId: req.user.id },
            include: [{
                model: User,
                attributes: ['username', 'email']
            }],
            attributes: ['assigned_grade', 'assigned_section', 'subjects']
        });

        if (!teacher) {
            return res.status(404).json({ error: 'Teacher record not found' });
        }

        // Return the grade and section as a "class"
        res.json([{
            grade: teacher.assigned_grade,
            section: teacher.assigned_section,
            subjects: teacher.subjects ? teacher.subjects.split(',').map(s => s.trim()) : []
        }]);
    } catch (error) {
        console.error('Error fetching teacher classes:', error);
        res.status(500).json({ error: 'Failed to fetch classes' });
    }
});

// Get students for a specific grade level and section
router.get('/teacher/students', authenticate, authorize(['teacher']), async (req, res) => {
    try {
        const teacher = await Teacher.findOne({
            where: { userId: req.user.id },
            attributes: ['assigned_grade', 'assigned_section']
        });

        if (!teacher) {
            return res.status(404).json({ error: 'Teacher record not found' });
        }

        console.log('Teacher found:', teacher.toJSON()); // Debug log

        // Find all students in this grade/section
        const students = await Student.findAll({
            where: {
                grade_level: teacher.assigned_grade,
                section: teacher.assigned_section,
                enrollment_status: 'Enrolled'  // Only show currently enrolled students
            },
            attributes: ['id', 'firstName', 'lastName', 'email', 'enrollment_status', 'grade_level', 'section'],
            include: [{
                model: User,
                attributes: ['email', 'username']
            }]
        });

        console.log('Students found:', students.length); // Debug log

        // Format student data for the frontend
        const formattedStudents = students.map(student => ({
            id: student.id,
            studentId: student.id.toString().padStart(4, '0'),  // Format ID as 4 digits
            name: `${student.firstName} ${student.lastName}`,
            email: student.User ? student.User.email : student.email,
            status: student.enrollment_status,
            gradeLevel: student.grade_level,
            section: student.section
        }));

        res.json(formattedStudents);
    } catch (error) {
        console.error('Error fetching students:', error);
        res.status(500).json({ error: 'Failed to fetch students' });
    }
});

module.exports = router;