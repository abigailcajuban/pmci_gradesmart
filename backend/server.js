const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const dotenv = require('dotenv');
dotenv.config();

const studentRoutes = require('./routes/studentRoutes');
const authRoutes = require('./routes/authRoutes');
const db = require('./config/db');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'views')));

// API routes
app.use('/api/student', studentRoutes);
app.use('/api/auth', authRoutes);

// Serve static files and HTML pages
app.get('/dashboard/student/profile', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'views', 'dashboard', 'student', 'profile.html'));
});

// Serve the reset-password page
app.get('/reset-password', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'views', 'reset-password.html'));
});

app.listen(3000, () => {
  console.log('🚀 Server running on http://localhost:3000');
});
