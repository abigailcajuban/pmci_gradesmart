const User = require('../models/User');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Admin = require('../models/Admin');
const Academic = require('../models/Academic');
const Request = require('../models/Request');
const Announcement = require('../models/Announcement');
const bcrypt = require('bcryptjs');

// Users Management
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: ['id', 'username', 'email', 'role', 'createdAt'],
            order: [['createdAt', 'DESC']]
        });
        res.json(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
};

exports.createUser = async (req, res) => {
    try {
        const { username, email, password, role } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            username,
            email,
            password: hashedPassword,
            role
        });
        res.status(201).json({ message: 'User created successfully', userId: user.id });
    } catch (error) {
        console.error('Error creating user:', error);
        res.status(500).json({ error: 'Failed to create user' });
    }
};


// Academic Management
exports.getAcademicRecords = async (req, res) => {
    try {
        const records = await Academic.findAll({
            order: [['createdAt', 'DESC']]
        });
        res.json(records);
    } catch (error) {
        console.error('Error fetching academic records:', error);
        res.status(500).json({ error: 'Failed to fetch academic records' });
    }
};

exports.createAcademicRecord = async (req, res) => {
    try {
        const record = await Academic.create(req.body);
        res.status(201).json(record);
    } catch (error) {
        console.error('Error creating academic record:', error);
        res.status(500).json({ error: 'Failed to create academic record' });
    }
};

// Request Management
exports.getAllRequests = async (req, res) => {
    try {
        const requests = await Request.findAll({
            order: [['createdAt', 'DESC']],
            include: [
                {
                    model: User,
                    attributes: ['username', 'email']
                }
            ]
        });
        res.json(requests);
    } catch (error) {
        console.error('Error fetching requests:', error);
        res.status(500).json({ error: 'Failed to fetch requests' });
    }
};

exports.updateRequestStatus = async (req, res) => {
    try {
        const { requestId } = req.params;
        const { status } = req.body;
        
        const request = await Request.findByPk(requestId);
        if (!request) {
            return res.status(404).json({ error: 'Request not found' });
        }

        await request.update({ status });
        res.json({ message: 'Request status updated successfully' });
    } catch (error) {
        console.error('Error updating request:', error);
        res.status(500).json({ error: 'Failed to update request' });
    }
};

// Grade Monitoring
exports.getStudentGrades = async (req, res) => {
    try {
        const students = await Student.findAll({
            include: [
                {
                    model: Academic,
                    attributes: ['subject', 'grade', 'semester']
                }
            ]
        });
        res.json(students);
    } catch (error) {
        console.error('Error fetching student grades:', error);
        res.status(500).json({ error: 'Failed to fetch student grades' });
    }
};

// Statistics and Dashboard Data
exports.getDashboardStats = async (req, res) => {
    try {
        const stats = {
            totalStudents: await Student.count(),
            totalTeachers: await Teacher.count(),
            totalRequests: await Request.count(),
            recentAnnouncements: await Announcement.findAll({
                limit: 5,
                order: [['createdAt', 'DESC']]
            })
        };
        res.json(stats);
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
    }
};
