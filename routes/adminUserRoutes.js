const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const { authenticate, authorize } = require('../middlewares/auth');
const sequelize = require('../config/database');
const User = require('../models/User');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Admin = require('../models/Admin');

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

        // Create user in transaction
        const result = await sequelize.transaction(async (t) => {
            // Create base user
            const user = await User.create({
                username: usernameToUse,
                name,
                email,
                password: hashedPassword,
                role
            }, { transaction: t });

            // Only create role-specific records when we have the required data.
            // The Student and Teacher models have many required fields and creating
            // them here with incomplete data causes validation errors. Instead,
            // we create an Admin record for admin users (it requires only userId)
            // and skip creating Student/Teacher rows — those should be created
            // through the enrollment workflow or a dedicated form.
            if (role === 'admin') {
                await Admin.create({
                    userId: user.id
                }, { transaction: t });
            }

            return user;
        });

        res.status(201).json({
            message: 'User created successfully',
            user: {
                id: result.id,
                name: result.name,
                email: result.email,
                role: result.role
            }
        });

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