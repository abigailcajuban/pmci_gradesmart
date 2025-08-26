const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const { sequelize } = require('../config/database');
const User = require('../models/User');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Admin = require('../models/Admin');

// Public user registration (no authentication required)
router.post('/', async (req, res) => {
  try {
    const { username, email, password, role } = req.body;

    // Validate input
    if (!username || !email || !password || !role) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Validate role
    if (!['student', 'teacher', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role selected' });
    }

    // Check for existing username
    const existingUsername = await User.findOne({ where: { username } });
    if (existingUsername) {
      return res.status(400).json({ error: 'Username is already taken' });
    }

    // Check for existing email
    const existingEmail = await User.findOne({ where: { email } });
    if (existingEmail) {
      return res.status(400).json({ error: 'Email is already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Start transaction
    const t = await sequelize.transaction();

    try {
      // Create user first
      const user = await User.create({
        username,
        email,
        password: hashedPassword,
        role
      }, { transaction: t });

      // Based on role, create corresponding record
      if (role === 'student') {
        await Student.create({
          userId: user.id,
        }, { transaction: t });
      } else if (role === 'teacher') {
        await Teacher.create({
          userId: user.id,
        }, { transaction: t });
      } else if (role === 'admin') {
        await Admin.create({
          userId: user.id,
        }, { transaction: t });
      }

      // Commit transaction
      await t.commit();
      return res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
      // If error, rollback changes
      await t.rollback();
      console.error('Registration error:', error);
      return res.status(500).json({ error: 'Registration failed' });
    }
  } catch (err) {
    console.error('Public registration error:', err);
    return res.status(500).json({ error: 'Registration failed' });
  }
});

module.exports = router;