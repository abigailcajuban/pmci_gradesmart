const Student = require('../models/Student');

exports.getProfile = async (req, res) => {
    try {
        const student = await Student.findOne({
            where: { id: req.user.id }
        });

        if (!student) {
            return res.status(404).json({ error: 'Student profile not found' });
        }

        res.json(student);
    } catch (err) {
        console.error('Error fetching profile:', err);
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const student = await Student.findOne({
            where: { id: req.user.id }
        });

        if (!student) {
            return res.status(404).json({ error: 'Student profile not found' });
        }

        await student.update(req.body);
        res.json({ message: 'Profile updated successfully', student });
    } catch (err) {
        console.error('Error updating profile:', err);
        res.status(500).json({ error: 'Failed to update profile' });
    }
};

exports.createStudent = async (req, res) => {
    try {
        console.log('Received student data:', req.body); // Debug log
        
        // Validate required fields
        const requiredFields = ['firstName', 'lastName', 'gradeLevel', 'section', 'academicYear'];
        const missingFields = requiredFields.filter(field => !req.body[field]);
        
        if (missingFields.length > 0) {
            return res.status(400).json({
                error: 'Missing required fields',
                fields: missingFields
            });
        }

        // Generate a unique student number (current year + 4 random digits)
        const currentYear = new Date().getFullYear().toString();
        const randomDigits = Math.floor(1000 + Math.random() * 9000).toString();
        const studentNumber = currentYear + randomDigits;
        
        // Create student with required and optional fields
        const studentData = {
            ...req.body,
            studentNumber,
            enrollmentStatus: 'Not Enrolled',
            educationLevel: req.body.educationLevel || 'Senior High School',
            gender: req.body.gender || 'Male',
            dateOfBirth: req.body.dateOfBirth || new Date(),
            placeOfBirth: req.body.placeOfBirth || 'TBD',
            address: req.body.address || 'TBD',
            // Use guardian info for emergency contact if not provided
            emergencyContact: req.body.emergencyContact || req.body.guardianName,
            emergencyContactNumber: req.body.emergencyContactNumber || req.body.guardianContact,
            emergencyContactRelationship: req.body.emergencyContactRelationship || req.body.guardianRelationship
        };

        console.log('Attempting to create student with data:', studentData); // Debug log
        
        const student = await Student.create(studentData);
        
        console.log('Student created successfully:', student); // Debug log

        res.status(201).json({
            message: 'Student created successfully',
            student
        });
    } catch (err) {
        console.error('Detailed error creating student:', {
            message: err.message,
            stack: err.stack,
            name: err.name
        });
        
        // Send appropriate error response
        if (err.name === 'SequelizeValidationError') {
            res.status(400).json({
                error: 'Validation error',
                details: err.errors.map(e => ({
                    field: e.path,
                    message: e.message
                }))
            });
        } else {
            res.status(500).json({ 
                error: 'Failed to create student',
                details: err.message
            });
        }
    }
};

exports.updateStudent = async (req, res) => {
    try {
        const student = await Student.findByPk(req.params.id);
        
        if (!student) {
            return res.status(404).json({ error: 'Student not found' });
        }

        await student.update(req.body);
        res.json({
            message: 'Student updated successfully',
            student
        });
    } catch (err) {
        console.error('Error updating student:', err);
        res.status(500).json({ 
            error: 'Failed to update student',
            details: err.message
        });
    }
};

exports.getAllStudents = async (req, res) => {
    try {
        const students = await Student.findAll({
            order: [
                ['gradeLevel', 'ASC'],
                ['section', 'ASC'],
                ['lastName', 'ASC']
            ]
        });

        res.json(students);
    } catch (err) {
        console.error('Error fetching students:', err);
        res.status(500).json({ error: 'Failed to fetch students' });
    }
};

exports.getStudentById = async (req, res) => {
    try {
        const student = await Student.findByPk(req.params.id);
        
        if (!student) {
            return res.status(404).json({ error: 'Student not found' });
        }
        
        res.json(student);
    } catch (err) {
        console.error('Error fetching student:', err);
        res.status(500).json({ error: 'Failed to fetch student' });
    }
};

exports.deleteStudent = async (req, res) => {
    try {
        const student = await Student.findByPk(req.params.id);
        
        if (!student) {
            return res.status(404).json({ error: 'Student not found' });
        }

        await student.destroy();
        res.json({ message: 'Student deleted successfully' });
    } catch (err) {
        console.error('Error deleting student:', err);
        res.status(500).json({ error: 'Failed to delete student' });
    }
};
