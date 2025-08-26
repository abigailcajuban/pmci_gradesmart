require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
const sequelize = require('./config/database');

// Create Express app instance
const app = express();
const PORT = process.env.PORT || 3000;

// Import route handlers
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const studentRoutes = require('./routes/students');
const teacherRoutes = require('./routes/teachers');
const academicRoutes = require('./routes/academics');
const publicRegisterRoute = require('./routes/publicRegister');
const dashboardRoutes = require('./routes/dashboard');
const adminRoutes = require('./routes/admin');

// Middleware setup
app.use(cors());
app.use(express.json());
app.use(cookieParser());

// Static file serving with cache control
app.use('/static', express.static(path.join(__dirname, 'public'), {
    etag: false,
    maxAge: '0',
    setHeaders: (res, path) => {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
    }
}));

// Serve static assets from public directory
app.use(express.static(path.join(__dirname, 'public')));

// Serve files from the views directory
app.use(express.static(path.join(__dirname, 'views'), {
    etag: false,
    maxAge: '0',
    setHeaders: (res, path) => {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
    }
}));

// Setup route handlers
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/academics', academicRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/admin', adminRoutes);

// Public HTML routes
app.get('/', (req, res) => {
    res.redirect('/login.html');
});

// API Routes
app.use('/api/register', publicRegisterRoute);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/academics', academicRoutes);

// Protected dashboard routes
app.use('/dashboard', dashboardRoutes);
app.use('/dashboard/admin', adminRoutes);
app.use('/admin', adminRoutes);  // Mount admin routes at /admin

// Error handling for file not found
app.use((err, req, res, next) => {
    if (err.code === 'ENOENT') {
        console.error('File not found:', err.path);
        res.status(404).send('Page not found');
    } else {
        console.error('Error:', err);
        res.status(500).send('Something broke!');
    }
});

// Handle 404
app.use((req, res) => {
    console.log('404 for:', req.url);
    res.status(404).send('Page not found');
});

// Database connection and server start
sequelize.sync()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    })
    .catch(err => {
        console.error('Database connection failed:', err);
    });

module.exports = app;

