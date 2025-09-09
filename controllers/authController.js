const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { Op } = require('sequelize');
const { sendPasswordResetEmail, sendOTPEmail } = require('../utils/emailService');

// Store OTPs temporarily (in production, use Redis or similar)
const otpStore = new Map();

// Generate OTP
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}
const { randomBytes } = require('crypto');

exports.sendOTP = async (req, res) => {
  const { email, userType, username } = req.body;
  console.log('Sending OTP to:', email, 'Type:', userType, 'Username:', username);

  try {
    // Check if email is already registered
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      console.log('Email already registered:', email);
      return res.status(400).json({ error: 'Email is already registered' });
    }

    // Check if username is already taken
    if (username) {
      const existingUsername = await User.findOne({ where: { username } });
      if (existingUsername) {
        console.log('Username already taken:', username);
        return res.status(400).json({ error: 'Username is already taken' });
      }
    }

    // Generate OTP
    const otp = generateOTP();
    console.log('Generated OTP for:', email, 'OTP:', otp);
    
    // Store OTP with timestamp
    otpStore.set(email, {
      otp,
      timestamp: Date.now(),
      attempts: 0,
      userType
    });

    // Send OTP email
    try {
      const emailSent = await sendOTPEmail(email, otp, userType);
      if (!emailSent) {
        console.error('Email sending failed through service');
        return res.status(500).json({ error: 'Failed to send OTP email' });
      }
      console.log('OTP email sent successfully to:', email);
    } catch (emailErr) {
      console.error('Email sending error:', emailErr);
      return res.status(500).json({ error: 'Email service error' });
    }

    res.json({ message: 'OTP sent successfully' });
  } catch (err) {
    console.error('Send OTP error:', err);
    res.status(500).json({ error: err.message || 'Failed to process request' });
  }
};

exports.register = async (req, res) => {
  const { name, username, email, password, role, otp } = req.body;

  try {
    // Verify OTP
    const storedOTPData = otpStore.get(email);
    
    if (!storedOTPData || storedOTPData.otp !== otp) {
      return res.status(400).json({ error: 'Invalid OTP' });
    }

    // Check if username is already taken
    const existingUsername = await User.findOne({ where: { username } });
    if (existingUsername) {
      return res.status(400).json({ error: 'Username is already taken' });
    }

    // Check OTP expiry (5 minutes)
    if (Date.now() - storedOTPData.timestamp > 5 * 60 * 1000) {
      otpStore.delete(email);
      return res.status(400).json({ error: 'OTP expired' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      name,
      username,
      email,
      password: hashedPassword,
      role: role
    });

    // Clear OTP
    otpStore.delete(email);

    res.json({
      message: 'Registration successful',
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Registration failed' });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  console.log('Login attempt for:', email);
  
  try {
    // Find user by email only, without checking role
    const user = await User.findOne({ where: { email } });
    if (!user) {
      console.log('User not found:', email);
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    console.log('User found:', user.email, 'Role:', user.role);

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log('Password mismatch for user:', username);
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    console.log('Password match successful');

    // Generate token
    const payload = { 
      id: user.id, 
      role: user.role,
      email: user.email,
      name: user.name || user.username,
      lastName: user.lastName || '' // Add lastName to the payload
    };
    console.log('Token payload:', payload);
    
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' });
    const dashboardUrl = `/dashboard/${user.role}`;
    
    console.log('Login successful, redirecting to:', dashboardUrl);
    
    // Set both cookie and send token in response
    res.cookie('token', token, {
      httpOnly: false, // Changed to false so JavaScript can access it
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });

    // Send response with token and user info
    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        role: user.role,
        email: user.email,
        name: user.name || user.username
      },
      redirectUrl: dashboardUrl
    });
  } catch (err) {
    res.status(500).json({ error: 'Login failed' });
  }
};

// Add verification endpoint
exports.verifyToken = async (req, res) => {
  try {
    const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id);
    
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    res.json({ 
      valid: true, 
      user: {
        id: user.id,
        role: user.role,
        email: user.email,
        name: user.name || user.username
      }
    });
  } catch (error) {
    console.error('Token verification error:', error);
    res.status(401).json({ error: 'Invalid token' });
  }
};

exports.forgotPassword = async (req, res) => {
  const { email, userType } = req.body;

  try {
    // Find user by email and type
    const user = await User.findOne({ 
      where: { 
        email,
        role: userType
      } 
    });

    // Always return the same response regardless of whether user exists
    // This prevents email enumeration attacks
    if (!user) {
      return res.json({ 
        message: 'If an account exists with that email, you will receive password reset instructions' 
      });
    }

    // Generate reset token
    const resetToken = randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour from now

    // Save reset token and expiry to user
    await user.update({
      resetToken,
      resetTokenExpiry
    });

    // Generate reset link using the server port
    const baseUrl = `http://localhost:${process.env.PORT || 3000}`;
    const resetLink = `${baseUrl}/reset-password.html?token=${resetToken}`;

    // Send reset email
    const emailSent = await sendPasswordResetEmail(email, resetLink, user.username);

    if (!emailSent) {
      return res.status(500).json({
        error: 'Failed to send reset email. Please try again later.'
      });
    }

    res.json({ 
      message: 'If an account exists with that email, you will receive password reset instructions' 
    });

  } catch (err) {
    console.error('Password reset error:', err);
    res.status(500).json({ 
      error: 'Failed to process password reset request' 
    });
  }
};

exports.resetPassword = async (req, res) => {
  const { token, password } = req.body;

  try {
    // Find user with valid reset token
    const user = await User.findOne({
      where: {
        resetToken: token,
        resetTokenExpiry: {
          [Op.gt]: new Date() // Token hasn't expired
        }
      }
    });

    if (!user) {
      return res.status(400).json({
        error: 'Invalid or expired reset token'
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Update user's password and clear reset token
    await user.update({
      password: hashedPassword,
      resetToken: null,
      resetTokenExpiry: null
    });

    res.json({
      message: 'Password has been reset successfully'
    });

  } catch (err) {
    console.error('Password reset error:', err);
    res.status(500).json({
      error: 'Failed to reset password'
    });
  }
};
