const express = require('express');
const router = express.Router();
const path = require('path');
const bcrypt = require('bcryptjs');
const { authenticate, authorize } = require('../middlewares/auth');
const Admin = require('../models/Admin');
const User = require('../models/User');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Request = require('../models/Request');
const Announcement = require('../models/Announcement');

// Student Management Routes
router.get('/students', authenticate, authorize(['admin']), (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'views', 'dashboard', 'admin', 'students.html'));
});
const multer = require('multer');

// Admin dashboard pages
router.get('/', authenticate, authorize(['admin']), (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'views', 'dashboard', 'admin.html'));
});

router.get('/users', authenticate, authorize(['admin']), (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'views', 'dashboard', 'admin', 'users.html'));
});

router.get('/announcements', authenticate, authorize(['admin']), (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'views', 'dashboard', 'admin', 'announcements.html'));
});

router.get('/grades', authenticate, authorize(['admin']), (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'views', 'dashboard', 'admin', 'grades.html'));
});

router.get('/academic', authenticate, authorize(['admin']), (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'views', 'dashboard', 'admin', 'academic.html'));
});

router.get('/requests', authenticate, authorize(['admin']), (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'views', 'dashboard', 'admin', 'requests.html'));
});

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '..', 'public', 'uploads'));
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ storage: storage });

// Announcements routes
router.post('/api/announcements', authenticate, authorize(['admin']), async (req, res) => {
    try {
        console.log('Received announcement data:', req.body);
        const { title, content, category, target } = req.body;
        
        const announcement = await Announcement.create({
            title,
            content,
            category,
            target,
            authorId: req.user.id,
            status: 'published',
            createdAt: new Date(),
            updatedAt: new Date()
        });
        
        console.log('Created announcement:', announcement);
        res.status(201).json(announcement);
    } catch (error) {
        console.error('Error creating announcement:', error);
        res.status(500).json({ 
            error: 'Failed to create announcement',
            details: error.message 
        });
    }
});

router.get('/api/announcements', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const announcements = await Announcement.findAll({
            order: [['createdAt', 'DESC']]
        });
        res.json(announcements);
    } catch (error) {
        console.error('Error fetching announcements:', error);
        res.status(500).json({ error: 'Failed to fetch announcements' });
    }
});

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

// Announcements view
router.get('/announcements', authenticate, authorize(['admin']), (req, res) => {
    const filePath = path.join(__dirname, '..', 'views', 'dashboard', 'admin', 'announcements.html');
    console.log('Serving admin announcements from:', filePath);
    res.sendFile(filePath, (err) => {
        if (err) {
            console.error('Error serving announcements.html:', err);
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

// API Routes

// Dashboard Data
router.get('/api/dashboard-stats', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const [students, teachers, pendingRequests] = await Promise.all([
            Student.count(),
            Teacher.count(),
            Request.count({ where: { status: 'pending' } })
        ]);

        res.json({
            totalStudents: students,
            totalTeachers: teachers,
            pendingRequests: pendingRequests
        });
    } catch (err) {
        console.error('Error fetching dashboard stats:', err);
        res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
    }
});

// User Management
router.get('/api/users', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: { exclude: ['password'] },
            include: [
                { model: Student, required: false },
                { model: Teacher, required: false }
            ]
        });
        res.json(users);
    } catch (err) {
        console.error('Error fetching users:', err);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

router.post('/api/users', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role
        });

        res.status(201).json({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        });
    } catch (err) {
        console.error('Error creating user:', err);
        res.status(500).json({ error: 'Failed to create user' });
    }
});

router.put('/api/users/:id', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const { name, email, password, role, status } = req.body;
        const user = await User.findByPk(req.params.id);
        
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const updates = { name, email, role, status };
        if (password) {
            updates.password = await bcrypt.hash(password, 10);
        }

        await user.update(updates);
        res.json({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status
        });
    } catch (err) {
        console.error('Error updating user:', err);
        res.status(500).json({ error: 'Failed to update user' });
    }
});

router.delete('/api/users/:id', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        await user.destroy();
        res.json({ message: 'User deleted successfully' });
    } catch (err) {
        console.error('Error deleting user:', err);
        res.status(500).json({ error: 'Failed to delete user' });
    }
});

// Grade Management
router.post('/api/grades/import', authenticate, authorize(['admin']), 
    upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        // Process the uploaded grades file
        // Add your grade import logic here

        res.json({ message: 'Grades imported successfully' });
    } catch (err) {
        console.error('Error importing grades:', err);
        res.status(500).json({ error: 'Failed to import grades' });
    }
});

// Request Management
router.get('/api/requests', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const requests = await Request.findAll({
            include: [
                { model: User, attributes: ['name', 'email'] }
            ],
            order: [['createdAt', 'DESC']]
        });
        res.json(requests);
    } catch (err) {
        console.error('Error fetching requests:', err);
        res.status(500).json({ error: 'Failed to fetch requests' });
    }
});

router.put('/api/requests/:id', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const { status, remarks } = req.body;
        const request = await Request.findByPk(req.params.id);
        
        if (!request) {
            return res.status(404).json({ error: 'Request not found' });
        }

        await request.update({ status, remarks });
        res.json(request);
    } catch (err) {
        console.error('Error updating request:', err);
        res.status(500).json({ error: 'Failed to update request' });
    }
});

// Announcement Management
router.get('/api/announcements', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const announcements = await Announcement.findAll({
            order: [['createdAt', 'DESC']]
        });
        res.json(announcements);
    } catch (err) {
        console.error('Error fetching announcements:', err);
        res.status(500).json({ error: 'Failed to fetch announcements' });
    }
});

router.post('/api/announcements', authenticate, authorize(['admin']), async (req, res) => {
    try {
            const { title, content, category, target } = req.body;
            const announcement = await Announcement.create({
                title,
                content,
                category,
                target,
                authorId: req.user.id
            });
        res.status(201).json(announcement);
    } catch (err) {
        console.error('Error creating announcement:', err);
        res.status(500).json({ error: 'Failed to create announcement' });
    }
});

router.put('/api/announcements/:id', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const { title, content, target_role } = req.body;
        const announcement = await Announcement.findByPk(req.params.id);
        
        if (!announcement) {
            return res.status(404).json({ error: 'Announcement not found' });
        }

        await announcement.update({ title, content, target_role });
        res.json(announcement);
    } catch (err) {
        console.error('Error updating announcement:', err);
        res.status(500).json({ error: 'Failed to update announcement' });
    }
});

router.delete('/api/announcements/:id', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const announcement = await Announcement.findByPk(req.params.id);
        
        if (!announcement) {
            return res.status(404).json({ error: 'Announcement not found' });
        }

        await announcement.destroy();
        res.json({ message: 'Announcement deleted successfully' });
    } catch (err) {
        console.error('Error deleting announcement:', err);
        res.status(500).json({ error: 'Failed to delete announcement' });
    }
});

module.exports = router;
