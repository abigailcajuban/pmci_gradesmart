const express = require('express');
const router = express.Router();
const path = require('path');
const { authenticate, authorize } = require('../middlewares/auth');
const Admin = require('../models/Admin');
const User = require('../models/User');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');

// Admin dashboard view
router.get('/', authenticate, authorize(['admin']), (req, res) => {
    const filePath = path.join(__dirname, '..', 'views', 'dashboard', 'admin.html');
    console.log('Serving admin dashboard from:', filePath);
    res.sendFile(filePath, (err) => {
        if (err) {
            console.error('Error serving admin.html:', err);
            res.status(500).send('Error loading page');
        }
    });
});

// Manage Users view
router.get('/users', authenticate, authorize(['admin']), (req, res) => {
    const filePath = path.join(__dirname, '..', 'views', 'dashboard', 'admin', 'users.html');
    console.log('Serving admin users from:', filePath);
    res.sendFile(filePath, (err) => {
        if (err) {
            console.error('Error serving users.html:', err);
            res.status(500).send('Error loading page');
        }
    });
});

// Grade Monitoring view
router.get('/grades', authenticate, authorize(['admin']), (req, res) => {
    const filePath = path.join(__dirname, '..', 'views', 'dashboard', 'admin', 'grades.html');
    console.log('Serving admin grades from:', filePath);
    res.sendFile(filePath, (err) => {
        if (err) {
            console.error('Error serving grades.html:', err);
            res.status(500).send('Error loading page');
        }
    });
});

// Academic Management view
router.get('/academic', authenticate, authorize(['admin']), (req, res) => {
    const filePath = path.join(__dirname, '..', 'views', 'dashboard', 'admin', 'academic.html');
    console.log('Serving admin academic from:', filePath);
    res.sendFile(filePath, (err) => {
        if (err) {
            console.error('Error serving academic.html:', err);
            res.status(500).send('Error loading page');
        }
    });
});

// Request Management view
router.get('/requests', authenticate, authorize(['admin']), (req, res) => {
    res.sendFile('requests.html', { root: './views/dashboard/admin' });
});

// Announcements view
router.get('/announcements', authenticate, authorize(['admin']), (req, res) => {
    res.sendFile('announcements.html', { root: './views/dashboard/admin' });
});

// Get admin dashboard data
router.get('/dashboard/data', authenticate, authorize(['admin']), async (req, res) => {
    try {
        // Get counts for different user types
        const [counts] = await User.sequelize.query(`
            SELECT 
                SUM(CASE WHEN role = 'student' THEN 1 ELSE 0 END) as studentCount,
                SUM(CASE WHEN role = 'teacher' THEN 1 ELSE 0 END) as teacherCount,
                SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as adminCount
            FROM users
        `);

        // Get admin profile
        const adminProfile = await Admin.findOne({
            where: { userId: req.user.id },
            include: [{
                model: User,
                attributes: ['username', 'email']
            }]
        });

        // Get recent users
        const recentUsers = await User.findAll({
            attributes: ['id', 'username', 'email', 'role', 'createdAt'],
            order: [['createdAt', 'DESC']],
            limit: 5
        });

        res.json({
            counts: counts[0],
            profile: adminProfile,
            recentUsers
        });
    } catch (error) {
        console.error('Admin dashboard error:', error);
        res.status(500).json({ error: 'Failed to load admin dashboard data' });
    }
});

// Get all users
router.get('/users', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: ['id', 'username', 'email', 'role', 'createdAt']
        });
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

// Get all teachers
router.get('/teachers', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const teachers = await Teacher.findAll({
            include: [{
                model: User,
                attributes: ['username', 'email']
            }]
        });
        res.json(teachers);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch teachers' });
    }
});

// Get all students
router.get('/students', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const students = await Student.findAll({
            include: [{
                model: User,
                attributes: ['username', 'email']
            }]
        });
        res.json(students);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch students' });
    }
});

// Update user role
router.put('/users/:id/role', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (!['student', 'teacher', 'admin'].includes(role)) {
            return res.status(400).json({ error: 'Invalid role' });
        }

        await User.update({ role }, {
            where: { id }
        });

        res.json({ message: 'User role updated successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update user role' });
    }
});

// Delete user
router.delete('/users/:id', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const { id } = req.params;
        await User.destroy({
            where: { id }
        });
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete user' });
    }
});

// Update admin profile
router.put('/profile', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const { department, position } = req.body;
        await Admin.update(
            { department, position },
            { where: { userId: req.user.id } }
        );
        res.json({ message: 'Profile updated successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

module.exports = router;
