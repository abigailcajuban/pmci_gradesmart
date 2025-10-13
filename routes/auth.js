const express = require('express');
const router = express.Router();

const path = require('path');
const authController = require('../controllers/authController');
const User = require('../models/User');
const { Op } = require('sequelize');

// Authentication routes
router.post('/login', authController.login);
router.post('/logout', (req, res) => {
    res.clearCookie('token');
    res.json({ message: 'Logged out successfully' });
});

// Token verification for reset password
router.get('/verify-reset-token', async (req, res) => {
    const { token } = req.query;
    if (!token) {
        return res.status(400).json({ error: 'Token is required' });
    }
    try {
        const user = await User.findOne({
            where: {
                resetToken: token,
                resetTokenExpiry: {
                    [Op.gt]: new Date()
                }
            }
        });
        if (!user) {
            return res.status(400).json({ error: 'Invalid or expired token' });
        }
        res.json({ valid: true });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Registration routes with OTP
router.post('/send-otp', authController.sendOTP);
router.post('/register', authController.register);

// Token verification route
router.get('/verify', authController.verifyToken);

// Password reset routes
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

module.exports = router;
