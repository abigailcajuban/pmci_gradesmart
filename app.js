require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
const sequelize = require('./config/database');

// Import model associations
require('./models/associations');

// Create Express app instance
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware setup
app.use(cors({
    origin: true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Add request logging middleware
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    console.log('Headers:', req.headers);
    if (req.method === 'POST') {
        console.log('Request body:', req.body);
    }
    next();
});

// Import routes
const announcementRoutes = require('./routes/announcements');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const studentRoutes = require('./routes/students');
const teacherRoutes = require('./routes/teachers');
const academicRoutes = require('./routes/academics');
const adminRoutes = require('./routes/admin');
const dashboardRoutes = require('./routes/dashboard');
const apiUsersRoutes = require('./routes/adminUserRoutes');
const teacherApiRoutes = require('./routes/teacherRoutes'); // Added teacher API routes
const studentApiRoutes = require('./routes/studentApi'); // Student API (terms & grades)

// API routes will be mounted below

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

// Set views directory
app.set('views', path.join(__dirname, 'views'));

// Import index route
const indexRouter = require('./routes/index');

// Setup API routes first
app.use('/api/auth', authRoutes);
app.use('/api/users', apiUsersRoutes); // Admin user management routes
app.use('/api/students', studentRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/academics', academicRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api', teacherApiRoutes); // Teacher's API routes (classes & students)
app.use('/api/student', studentApiRoutes); // Student-specific API endpoints

// Then mount the app routes
app.use('/dashboard', dashboardRoutes);
app.use('/admin', adminRoutes);  // Mount admin routes at /admin

// Finally mount the index router for any remaining routes
app.use('/', indexRouter);

// Development error handler
// Will print stacktrace
if (app.get('env') === 'development') {
    app.use((err, req, res, next) => {
        console.error('Error:', {
            message: err.message,
            error: err,
            stack: err.stack,
            url: req.url,
            method: req.method
        });

        // Handle specific types of errors
        if (err.code === 'ENOENT') {
            return res.status(404).json({
                message: 'File not found',
                path: err.path
            });
        }

        res.status(err.status || 500).json({
            message: err.message,
            error: err
        });
    });
}

// Production error handler
// No stacktraces leaked to user
app.use((err, req, res, next) => {
    console.error('Error:', {
        message: err.message,
        url: req.url,
        method: req.method
    });

    res.status(err.status || 500).json({
        message: err.message,
        error: {}
    });
});

// Handle 404 - Keep this as the last route
app.use((req, res) => {
    console.log('404 for:', req.url);
    res.status(404).json({
        message: 'Route not found',
        path: req.url
    });
});

// Database connection check
sequelize.authenticate() // Only verify the connection without altering tables
    .then(() => {
        console.log('Database connection has been established successfully.');
    })
    .catch(err => {
        console.error('Database connection failed:', err);
    });

module.exports = app;

