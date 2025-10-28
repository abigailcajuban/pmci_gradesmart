const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const { authenticate, authorize } = require('../middlewares/auth');
const sequelize = require('../config/database');
const User = require('../models/User');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Admin = require('../models/Admin');
const gradeSubjects = require('../utils/gradeSubjects');

// Debug: ensure this router file is loaded
console.log('adminUserRoutes module loaded');

// Router-level debug middleware
router.use((req, res, next) => {
    console.log('[adminUserRoutes] Incoming request:', req.method, req.url);
    next();
});

// API endpoint to get users
router.get('/', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: ['id', 'username', 'name', 'email', 'role', 'createdAt', 'updatedAt'],
            raw: true // Get plain objects
        });

        console.log('Found users:', users);

        // Transform the data
        const transformedUsers = users.map(user => ({
            id: user.id,
            name: user.name || user.username,
            role: user.role,
            email: user.email,
            status: 'active',
            lastLogin: user.updatedAt
        }));

        res.json(transformedUsers);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

// Create new user
router.post('/', authenticate, authorize(['admin']), async (req, res) => {
    try {
    const { name, email, password, role } = req.body;

        // Validate input
        if (!name || !email || !password || !role) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        // Check if email already exists
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        // Hash password
        // Basic password validation
        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters' });
        }

        // Validate role
        if (!['student', 'teacher', 'admin'].includes(role)) {
            return res.status(400).json({ error: 'Invalid role' });
        }

        // Generate a safe username from name or email (alphanumeric + underscores)
        function makeUsername(base) {
            return base.toLowerCase().replace(/[^a-z0-9_]/g, '_').replace(/__+/g, '_').replace(/^_|_$/g, '').substring(0,30) || 'user';
        }

        let baseUsername = makeUsername(name || email.split('@')[0]);
        let candidate = baseUsername;
        let counter = 0;
        while (await User.findOne({ where: { username: candidate } })) {
            counter += 1;
            candidate = `${baseUsername}_${counter}`.substring(0,30);
        }

        const usernameToUse = candidate;

        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user and role-specific records in a transaction
        const result = await sequelize.transaction(async (t) => {
            // Create base user
            const user = await User.create({
                username: usernameToUse,
                name,
                email,
                password: hashedPassword,
                role
            }, { transaction: t });

            // Admin record is simple
            if (role === 'admin') {
                await Admin.create({ userId: user.id }, { transaction: t });
            }

            // When creating a teacher from admin UI, accept grade/section and
            // automatically assign subjects based on grade level. We expect
            // the admin UI to send `gradeLevel` and `section` in the request body.
            if (role === 'teacher') {
                const { gradeLevel, section } = req.body;

                if (!gradeLevel || !section) {
                    throw new Error('gradeLevel and section are required for teacher users');
                }

                // Derive firstName / lastName from provided name
                let firstName = '';
                let lastName = '';
                if (name) {
                    const parts = name.trim().split(/\s+/);
                    firstName = parts[0] || '';
                    lastName = parts.length > 1 ? parts.slice(1).join(' ') : '';
                } else {
                    // fallback to email local part if name not provided
                    const local = email.split('@')[0];
                    firstName = local;
                    lastName = '';
                }

                // Lookup subjects for the grade level. The mapping file uses keys
                // like "Grade 11-GAS". Allow some flexibility by normalizing common
                // inputs (e.g., 'Grade 11 - GAS' -> 'Grade 11-GAS').
                const normalizeGradeKey = (g) => g ? g.replace(/\s*[-–—]\s*/g, '-').replace(/\s+/g, ' ').trim() : g;
                const normalized = normalizeGradeKey(gradeLevel);

                let subjects = gradeSubjects[normalized] || gradeSubjects[gradeLevel];

                // If still not found, attempt simple alternatives (e.g., 'Grade 11-GAS')
                if (!subjects && /Grade\s*11/i.test(gradeLevel)) {
                    if (/ABM/i.test(gradeLevel)) subjects = gradeSubjects['Grade 11-ABM'];
                    else subjects = gradeSubjects['Grade 11-GAS'];
                }
                if (!subjects && /Grade\s*12/i.test(gradeLevel)) {
                    if (/ABM/i.test(gradeLevel)) subjects = gradeSubjects['Grade 12-ABM'];
                    else subjects = gradeSubjects['Grade 12-GAS'];
                }

                // Fallback to an empty array if not found
                subjects = subjects || [];

                // Store subjects as comma-separated string in Teacher.subject to
                // avoid schema changes. This keeps downstream code unchanged.
                const subjectCsv = subjects.join(', ');

                await Teacher.create({
                    userId: user.id,
                    firstName,
                    lastName,
                    email,
                    subject: subjectCsv || 'Homeroom',
                    assigned_grade: gradeLevel,
                    assigned_section: section
                }, { transaction: t });
            }

            return user;
        });

        res.status(201).json({ message: 'User created successfully', user: { id: result.id, name: result.name, email: result.email, role: result.role } });

    } catch (error) {
        console.error('Error creating user:', {
            message: error.message,
            name: error.name,
            stack: error.stack,
            requestBody: req.body
        });
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({ error: 'This email is already registered' });
        } else if (error.name === 'SequelizeValidationError') {
            return res.status(400).json({ error: error.errors[0].message });
        }
        res.status(500).json({ error: 'Failed to create user. ' + error.message });
    }
});

module.exports = router;