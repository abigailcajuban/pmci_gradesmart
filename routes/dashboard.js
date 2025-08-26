const express = require('express');
const router = express.Router();
const path = require('path');
const { authenticate, authorize } = require('../middlewares/auth');

// Dashboard routes with role-based access
router.get('/student', authenticate, authorize(['student']), async (req, res) => {
    res.sendFile('dashboard/student.html', { root: './views' });
});

// Student dashboard sub-pages
router.get('/student/profile', authenticate, authorize(['student']), async (req, res) => {
    res.sendFile('dashboard/student/profile.html', { root: './views' });
});

router.get('/student/enrollment', authenticate, authorize(['student']), async (req, res) => {
    res.sendFile('dashboard/student/enrollment.html', { root: './views' });
});

router.get('/student/grades', authenticate, authorize(['student']), async (req, res) => {
    res.sendFile('dashboard/student/grades.html', { root: './views' });
});

router.get('/student/announcements', authenticate, authorize(['student']), async (req, res) => {
    res.sendFile('dashboard/student/announcements.html', { root: './views' });
});

router.get('/teacher', authenticate, authorize(['teacher']), (req, res) => {
    const filePath = path.join(__dirname, '..', 'views', 'dashboard', 'teacher.html');
    console.log('Serving teacher dashboard from:', filePath);
    res.sendFile(filePath);
});

// Teacher dashboard sub-pages
router.get('/teacher/schedule', authenticate, authorize(['teacher']), (req, res) => {
    const filePath = path.join(__dirname, '..', 'views', 'dashboard', 'teacher', 'schedule.html');
    console.log('Serving teacher schedule from:', filePath);
    res.sendFile(filePath, (err) => {
        if (err) {
            console.error('Error serving schedule.html:', err);
            res.status(500).send('Error loading page');
        }
    });
});

router.get('/teacher/grades', authenticate, authorize(['teacher']), (req, res) => {
    const filePath = path.join(__dirname, '..', 'views', 'dashboard', 'teacher', 'grades.html');
    console.log('Serving teacher grades from:', filePath);
    res.sendFile(filePath, (err) => {
        if (err) {
            console.error('Error serving grades.html:', err);
            res.status(500).send('Error loading page');
        }
    });
});

router.get('/teacher/students', authenticate, authorize(['teacher']), (req, res) => {
    const filePath = path.join(__dirname, '..', 'views', 'dashboard', 'teacher', 'students.html');
    console.log('Serving teacher students list from:', filePath);
    res.sendFile(filePath, (err) => {
        if (err) {
            console.error('Error serving students.html:', err);
            res.status(500).send('Error loading page');
        }
    });
});

router.get('/teacher/announcements', authenticate, authorize(['teacher']), (req, res) => {
    const filePath = path.join(__dirname, '..', 'views', 'dashboard', 'teacher', 'announcements.html');
    console.log('Serving teacher announcements from:', filePath);
    res.sendFile(filePath, (err) => {
        if (err) {
            console.error('Error serving announcements.html:', err);
            res.status(500).send('Error loading page');
        }
    });
});

router.get('/admin', authenticate, authorize(['admin']), async (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'views', 'dashboard', 'admin.html'));
});

// API endpoints for dashboard data
router.get('/student/data', authenticate, authorize(['student']), async (req, res) => {
    try {
        // Add logic to fetch student's grades, courses, and assignments
        const userData = {
            grades: [], // Fetch from database
            courses: [], // Fetch from database
            assignments: [] // Fetch from database
        };
        res.json(userData);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch dashboard data' });
    }
});

router.get('/teacher/data', authenticate, authorize(['teacher']), async (req, res) => {
    try {
        // Add logic to fetch teacher's classes and students
        const userData = {
            classes: [], // Fetch from database
            students: [], // Fetch from database
        };
        res.json(userData);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch dashboard data' });
    }
});

router.get('/admin/data', authenticate, authorize(['admin']), async (req, res) => {
    try {
        // Add logic to fetch admin dashboard data
        const userData = {
            users: [], // Fetch from database
            classes: [], // Fetch from database
            systemSettings: {} // Fetch from database
        };
        res.json(userData);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch dashboard data' });
    }
});

module.exports = router;
