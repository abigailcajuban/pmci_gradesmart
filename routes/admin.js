const express = require('express');
const router = express.Router();
const path = require('path');
const bcrypt = require('bcryptjs');
const sequelize = require('../config/database');
const { Op } = require('sequelize');

function generateRandomString(len = 10) {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let out = '';
    for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
}
const { authenticate, authorize } = require('../middlewares/auth');
const Admin = require('../models/Admin');
const User = require('../models/User');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Request = require('../models/Request');
const Announcement = require('../models/Announcement');
const GradeSubject = require('../models/GradeSubject');
const Subject = require('../models/Subject');
const Academic = require('../models/Academic');
const { sendPasswordResetEmail } = require('../utils/emailService');
const { randomBytes } = require('crypto');

// Import user routes
const userRoutes = require('./api/users');

// Use user routes for the /api/users endpoint
router.use('/api/users', userRoutes);

// Student Management Routes
router.get('/students', authenticate, authorize(['admin']), (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'views', 'dashboard', 'admin', 'students.html'));
});
const multer = require('multer');

// Admin dashboard pages
router.get('/', authenticate, authorize(['admin']), (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'views', 'dashboard', 'admin.html'));
});

// Enrollment page
router.get('/enrollment', authenticate, authorize(['admin']), (req, res) => {
    const filePath = path.join(__dirname, '..', 'views', 'dashboard', 'admin', 'enrollment.html');
    console.log('Attempting to serve file:', filePath); // Add logging
    res.sendFile(filePath);
});

// Handle enrollment form submission
router.post('/enrollment', authenticate, authorize(['admin']), async (req, res) => {
    try {
        console.log('Enrollment form submitted by user:', req.user && req.user.id);
        // Log a sanitized view of the incoming form for debugging (avoid logging any sensitive fields)
        const allowed = [
            'studentNumber','firstName','middleName','lastName','suffix','chineseName','gender',
            'dateOfBirth','placeOfBirth','email','educationLevel','gradeLevel','section','academicYear','remarks'
        ];
        const sanitized = {};
        for (const k of allowed) if (req.body[k] !== undefined) sanitized[k] = req.body[k];
        console.log('Enrollment payload (sanitized):', sanitized);
        // Validate student number format (e.g., 2025-0077)
        const studentNumberPattern = /^\d{4}-\d{4}$/;
        if (!req.body.studentNumber || !studentNumberPattern.test(req.body.studentNumber)) {
            return res.status(400).json({ error: 'Invalid student number format. Please use e.g. 2025-0077.' });
        }
        // Map incoming form fields to Student model attributes
        const payload = {
            student_number: req.body.studentNumber,
            first_name: req.body.firstName,
            middle_name: req.body.middleName || null,
            last_name: req.body.lastName,
            suffix: req.body.suffix || null,
            chinese_name: req.body.chineseName || null,
            gender: req.body.gender,
            date_of_birth: req.body.dateOfBirth,
            place_of_birth: req.body.placeOfBirth,
            // address and direct contact fields intentionally omitted per request
            address: '',
            contact_number: null,
            email: req.body.email || null,
            education_level: req.body.educationLevel,
            grade_level: req.body.gradeLevel,
            section: req.body.section,
            academic_year: req.body.academicYear,
            // guardian/family name/contact fields omitted per request
            remarks: req.body.remarks || null,
            enrollment_status: 'Enrolled'
        };

        // Use a transaction so Student and User creation are atomic
        const t = await sequelize.transaction();
        try {
            let createdUser = null;
            let plainPassword = null;

            // If email provided, try to find an existing user with that email first.
            // If none exists, create the User first so Student can reference userId.
            if (req.body.email) {
                const existing = await User.findOne({ where: { email: req.body.email }, transaction: t });
                if (existing) {
                    console.log('Found existing user for email; linking student to existing user id=', existing.id);
                    // Generate a reset token for existing user so they can create/reset their password
                    const resetToken = randomBytes(32).toString('hex');
                    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour
                    await existing.update({ resetToken, resetTokenExpiry }, { transaction: t });
                    createdUser = existing;
                } else {

                    // Generate a username that complies with User model validation:
                    // - only [a-z0-9_] allowed
                    // - length between 3 and 30
                    const sanitize = (s) => (s || '').toString().toLowerCase().replace(/[^a-z0-9]/g, '');
                    // join with underscore and trim duplicated/edge underscores
                    let base = (sanitize(req.body.firstName) + '_' + sanitize(req.body.lastName)).replace(/_+/g, '_').replace(/^_|_$/g, '');
                    if (!base) base = `user${Date.now()}`;

                    // ensure base has minimum length; if not, append digits
                    if (base.length < 3) base = (base + Math.floor(100 + Math.random() * 900)).slice(0, 30);

                    let usernameCandidate = base;
                    // ensure uniqueness within transaction by appending numeric suffix if needed
                    let suffix = 0;
                    while (await User.findOne({ where: { username: usernameCandidate }, transaction: t })) {
                        suffix += 1;
                        // keep within 30 chars
                        usernameCandidate = (base + suffix).slice(0, 30);
                    }

                    // Create a random password hash to satisfy the non-nullable password field.
                    // We will also generate a reset token so the student can create their own password.
                    plainPassword = generateRandomString(10);
                    const hashed = await bcrypt.hash(plainPassword, 10);
                    const fullName = [req.body.firstName, req.body.middleName, req.body.lastName].filter(Boolean).join(' ');

                    createdUser = await User.create({
                        username: usernameCandidate,
                        name: fullName || usernameCandidate,
                        email: req.body.email,
                        password: hashed,
                        role: 'student'
                    }, { transaction: t });

                    // Generate a reset token so the student can set their own password.
                    const resetToken = randomBytes(32).toString('hex');
                    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour

                    await createdUser.update({ resetToken, resetTokenExpiry }, { transaction: t });
                }
            }

            // Ensure payload.userId is set (null if no user created)
            payload.userId = createdUser ? createdUser.id : null;

            const newStudent = await Student.create(payload, { transaction: t });
            console.log('Created new student:', newStudent.id);

            await t.commit();

            // After commit, send a password-creation (reset) email if we created a user record.
            if (createdUser && createdUser.email) {
                try {
                    // Reload user to ensure resetToken is available (it was set within the transaction).
                    const refreshedUser = await User.findByPk(createdUser.id);
                    if (refreshedUser && refreshedUser.resetToken) {
                        const baseUrl = `http://localhost:${process.env.PORT || 3000}`;
                        const resetLink = `${baseUrl}/reset-password.html?token=${refreshedUser.resetToken}`;
                        const emailSent = await sendPasswordResetEmail(refreshedUser.email, resetLink, refreshedUser.username);
                        if (!emailSent) console.error('Failed to send enrollment password link to:', refreshedUser.email);
                    } else {
                        console.error('No reset token found for created user id=', createdUser.id);
                    }
                } catch (emailErr) {
                    console.error('Error sending enrollment email:', emailErr);
                }
            }

            // If the client expects HTML (form submit), redirect back to students page
            if (req.headers.accept && req.headers.accept.includes('text/html')) {
                return res.redirect('/admin/students');
            }

            // Otherwise respond with JSON; include created user metadata but do NOT expose generated passwords.
            const resp = { message: 'Student enrolled successfully', student: newStudent };
            if (createdUser) {
                resp.user = { id: createdUser.id, username: createdUser.username, email: createdUser.email };
                resp.note = 'A password creation link has been sent to the student email if available.';
            }
            return res.status(201).json(resp);
        } catch (innerErr) {
            await t.rollback();
            throw innerErr;
        }
    } catch (err) {
        console.error('Error enrolling student:', err && err.stack ? err.stack : err);
        // If validation error from Sequelize, surface messages
        if (err.name === 'SequelizeValidationError') {
            const messages = err.errors.map(e => e.message);
            return res.status(400).json({ error: 'Validation failed', details: messages });
        }
        res.status(500).json({ error: 'Failed to enroll student', details: err.message });
    }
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

// PDF import for enrollment - parse PDF and return extracted form-like data
const fs = require('fs');
const { parsePdfBuffer } = require('../utils/pdfImporter');
const { parseMasterlistBuffer } = require('../utils/pdfMasterlistParser');

router.post('/enrollment/import', authenticate, authorize(['admin']), upload.single('pdfFile'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const dataBuffer = fs.readFileSync(req.file.path);
        // Try masterlist parsing first (returns array of students)
        let parsed = await parseMasterlistBuffer(dataBuffer);
        if (parsed && parsed.length) {
            try { fs.unlinkSync(req.file.path); } catch (e) { /* ignore */ }
            return res.json({ type: 'masterlist', students: parsed });
        }

        // Fallback to generic parser for single-record PDFs
        const single = await parsePdfBuffer(dataBuffer);
        try { fs.unlinkSync(req.file.path); } catch (e) { /* ignore */ }
        res.json({ type: 'single', parsed: single });
    } catch (err) {
        console.error('Error parsing PDF:', err);
        res.status(500).json({ error: 'Failed to parse PDF', details: err.message });
    }
});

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

// Bulk assign subjects endpoint (admin)
router.post('/api/admin/assign-subjects', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const { gradeKey, schoolYear } = req.body;
        if (!gradeKey || !schoolYear) return res.status(400).json({ error: 'gradeKey and schoolYear are required' });

        // Find mapping
        const mappings = await GradeSubject.findAll({ where: { grade_key: gradeKey }, include: [{ model: Subject, as: 'subject' }] });
        if (!mappings || mappings.length === 0) return res.status(404).json({ error: 'No mapping found for gradeKey' });

        // Find students matching the gradeKey (grade_level equal to gradeKey or gradeKey prefix)
        const students = await Student.findAll({ where: { grade_level: gradeKey } });
        if (!students || students.length === 0) return res.status(404).json({ error: 'No students found for the provided gradeKey' });

        // Build list of candidate inserts but avoid duplicates
        const candidatePairs = [];
        students.forEach(s => {
            mappings.forEach(m => {
                candidatePairs.push({ studentId: s.id, subject: m.subject.name });
            });
        });

        // Query existing Academic rows for these students and schoolYear
        const studentIds = students.map(s => s.id);
        const existing = await Academic.findAll({ where: { studentId: studentIds, schoolYear } });
        const existingSet = new Set(existing.map(e => `${e.studentId}||${e.subject}`));

        const toInsert = [];
        candidatePairs.forEach(p => {
            const key = `${p.studentId}||${p.subject}`;
            if (!existingSet.has(key)) {
                toInsert.push({ studentId: p.studentId, subject: p.subject, grade: '', schoolYear, createdAt: new Date(), updatedAt: new Date() });
                existingSet.add(key); // prevent duplicates within this run
            }
        });

        if (toInsert.length) await Academic.bulkCreate(toInsert);
        res.json({ message: `Inserted ${toInsert.length} new subject records; skipped ${candidatePairs.length - toInsert.length} duplicates across ${students.length} students` });
    } catch (err) {
        console.error('Error in bulk assign subjects:', err);
        res.status(500).json({ error: 'Failed to assign subjects', details: err.message });
    }
});

// Return all grade keys and their mapped subjects for admin UI
router.get('/api/admin/grade-keys', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const mappings = await GradeSubject.findAll({ include: [{ model: Subject, as: 'subject' }] });
        // Group by grade_key
        const map = {};
        mappings.forEach(m => {
            const key = m.grade_key;
            map[key] = map[key] || [];
            if (m.subject && m.subject.name) map[key].push(m.subject.name);
        });
        res.json(map);
    } catch (err) {
        console.error('Error fetching grade keys:', err);
        res.status(500).json({ error: 'Failed to fetch grade keys' });
    }
});

// Admin page to trigger bulk assignment
router.get('/assign-subjects', authenticate, authorize(['admin']), (req, res) => {
    const filePath = path.join(__dirname, '..', 'views', 'dashboard', 'admin', 'assign-subjects.html');
    res.sendFile(filePath);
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

// Admin: Students API (for admin UI)
router.get('/api/admin/students/stats', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const total = await Student.count();
        const active = await Student.count({ where: { enrollment_status: 'Enrolled' } });
        // new enrollees in the last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const newEnrollees = await Student.count({ where: { createdAt: { [Op.gte]: thirtyDaysAgo } } });

        res.json({ total, active, newEnrollees });
    } catch (err) {
        console.error('Error fetching admin student stats:', err);
        res.status(500).json({ error: 'Failed to fetch student statistics' });
    }
});

// List students with optional filters
router.get('/api/admin/students', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const { educationLevel, gradeLevel, section } = req.query;
        const where = {};
        if (educationLevel) where.education_level = educationLevel;
        if (gradeLevel) where.grade_level = gradeLevel;
        if (section) where.section = section;

        const students = await Student.findAll({ where, order: [['grade_level', 'ASC'], ['section', 'ASC'], ['last_name', 'ASC']] });
        res.json(students);
    } catch (err) {
        console.error('Error fetching admin students list:', err);
        res.status(500).json({ error: 'Failed to fetch students' });
    }
});

// Get a single student by id
router.get('/api/admin/students/:id', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const student = await Student.findByPk(req.params.id);
        if (!student) return res.status(404).json({ error: 'Student not found' });
        res.json(student);
    } catch (err) {
        console.error('Error fetching student by id:', err);
        res.status(500).json({ error: 'Failed to fetch student' });
    }
});

// Search students by name or student number
router.get('/api/admin/students/search', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const query = (req.query.query || '').trim();
        if (!query) return res.json([]);

        const students = await Student.findAll({
            where: {
                [Op.or]: [
                    { student_number: { [Op.like]: `%${query}%` } },
                    { first_name: { [Op.like]: `%${query}%` } },
                    { last_name: { [Op.like]: `%${query}%` } }
                ]
            },
            limit: 50,
            order: [['last_name', 'ASC']]
        });

        res.json(students);
    } catch (err) {
        console.error('Error searching students:', err);
        res.status(500).json({ error: 'Failed to search students' });
    }
});

// User Management
router.get('/api/users', authenticate, authorize(['admin']), async (req, res) => {
    try {
        console.log('Fetching users for admin...'); // Debug log
        
        // First, try to get users without associations to check if basic query works
        const users = await User.findAll({
            attributes: [
                'id',
                'username',
                'name',
                'email',
                'role',
                'createdAt',
                'updatedAt'
            ],
            order: [['createdAt', 'DESC']]
        });
        
        console.log(`Found ${users.length} users`); // Debug log
        
        // Transform the data before sending
        const transformedUsers = users.map(user => {
            const plainUser = user.get({ plain: true });
            return {
                ...plainUser,
                status: 'active', // Default status
                lastLogin: plainUser.updatedAt // Using updatedAt as lastLogin
            };
        });
        
        console.log('Sending transformed users data'); // Debug log
        res.json(transformedUsers);
    } catch (err) {
        console.error('Error fetching users:', err);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

router.post('/api/users', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        // Generate username from email (before @) or from name, ensure valid and unique
        function makeUsername(base) {
            return base.toLowerCase().replace(/[^a-z0-9_]/g, '_').replace(/__+/g, '_').replace(/^_|_$/g, '').substring(0,30) || 'user';
        }
        let baseUsername = makeUsername(email.split('@')[0]);
        let candidate = baseUsername;
        let counter = 0;
        while (await User.findOne({ where: { username: candidate } })) {
            counter += 1;
            candidate = `${baseUsername}_${counter}`.substring(0,30);
        }
        const username = candidate;

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            username,
            name,
            email,
            password: hashedPassword,
            role
        });
        res.status(201).json({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            username: user.username
        });
    } catch (err) {
        console.error('Error creating user:', {
            message: err.message,
            name: err.name,
            stack: err.stack,
            requestBody: req.body
        });
        res.status(500).json({ error: 'Failed to create user', details: err.message });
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
