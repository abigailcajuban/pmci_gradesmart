const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middlewares/auth');
const User = require('../../models/User');
const Student = require('../../models/Student');
const Teacher = require('../../models/Teacher');
const Admin = require('../../models/Admin');

// Debug middleware
router.use((req, res, next) => {
    console.log('API Request:', {
        method: req.method,
        url: req.url,
        headers: req.headers,
        cookies: req.cookies,
        user: req.user
    });
    next();
});

// API endpoint to get all users
router.get('/', authenticate, authorize(['admin']), async (req, res) => {
    console.log('GET /api/users - Fetching users...');
    try {
        console.log('Querying database for users...');
        const users = await User.findAll({
            attributes: ['id', 'username', 'name', 'email', 'role', 'createdAt', 'updatedAt'],
            raw: true
        });

        console.log(`Found ${users.length} users in database`);

        // Transform the data to include status and additional info
        const transformedUsers = users.map(user => ({
            id: user.id,
            name: user.name || user.username,
            role: user.role,
            email: user.email,
            status: 'active', // You can modify this based on your user status logic
            lastLogin: user.updatedAt
        }));

        console.log('Sending transformed users data to client');
        res.json(transformedUsers);
    } catch (error) {
        console.error('Error fetching users:', error);
        console.error('Stack trace:', error.stack);
        if (error.name === 'SequelizeConnectionError') {
            return res.status(500).json({ error: 'Database connection error' });
        }
        res.status(500).json({ 
            error: 'Failed to fetch users',
            message: error.message
        });
    }
});

module.exports = router;