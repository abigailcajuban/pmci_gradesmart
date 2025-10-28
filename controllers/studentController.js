const Student = require('../models/Student');
const Academic = require('../models/Academic');
const GradeSubject = require('../models/GradeSubject');
const Subject = require('../models/Subject');
const fs = require('fs');
const path = require('path');

exports.getProfile = async (req, res) => {
    try {
        // The Student record is linked to the authenticated User via `userId`.
        const student = await Student.findOne({ where: { userId: req.user.id } });

        if (!student) return res.status(404).json({ error: 'Student profile not found' });

        // Build full name from parts
        const nameParts = [student.first_name, student.middle_name, student.last_name].filter(Boolean);
        const fullName = nameParts.join(' ');

        // Determine avatar file if uploaded under public/uploads/avatars/user-<userId>.*
        let avatarUrl = '/images/default-avatar.png';
        try {
            const avatarsDir = path.join(__dirname, '..', 'public', 'uploads', 'avatars');
            if (fs.existsSync(avatarsDir)) {
                const files = fs.readdirSync(avatarsDir);
                const match = files.find(f => f.startsWith(`user-${req.user.id}.`));
                if (match) avatarUrl = '/uploads/avatars/' + match;
            }
        } catch (e) {
            console.warn('Avatar lookup failed:', e && e.message);
        }

        // Map student fields to a clean API response expected by frontend
        const payload = {
            id: student.id,
            userId: student.userId,
            name: fullName,
            first_name: student.first_name,
            middle_name: student.middle_name,
            last_name: student.last_name,
            student_number: student.student_number,
            email: student.email,
            program: student.education_level || '',
            grade_level: student.grade_level,
            section: student.section,
            academic_year: student.academic_year,
            enrollment_status: student.enrollment_status,
            remarks: student.remarks,
            avatarUrl
        };

        res.json(payload);
    } catch (err) {
        console.error('Error fetching profile:', err);
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
};

// Handle avatar upload (saves file to public/uploads/avatars/user-<userId>.<ext>)
exports.uploadAvatar = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

        const filename = req.file.filename;
        const avatarUrl = '/uploads/avatars/' + filename;

        // Optionally, you could update a DB field here. For now we keep filename-based lookup.
        res.json({ avatarUrl });
    } catch (err) {
        console.error('Error uploading avatar:', err);
        res.status(500).json({ error: 'Failed to upload avatar' });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const student = await Student.findOne({ where: { userId: req.user.id } });
        if (!student) return res.status(404).json({ error: 'Student profile not found' });

        // Map incoming fields to Student model attributes
        const { name, email, student_number, program, grade_level } = req.body;

        const updates = {};
        if (email !== undefined) updates.email = email;
        if (student_number !== undefined) updates.student_number = student_number;
        if (grade_level !== undefined) updates.grade_level = grade_level;
        if (program !== undefined) updates.education_level = program; // map program -> education_level

        // If frontend sent a full name, try to split into first/middle/last
        if (name) {
            const parts = name.trim().split(/\s+/);
            if (parts.length === 1) {
                updates.first_name = parts[0];
            } else if (parts.length === 2) {
                updates.first_name = parts[0];
                updates.last_name = parts[1];
            } else if (parts.length >= 3) {
                updates.first_name = parts[0];
                updates.last_name = parts[parts.length - 1];
                updates.middle_name = parts.slice(1, parts.length - 1).join(' ');
            }
        }

        await student.update(updates);
        res.json({ message: 'Profile updated successfully', student: await Student.findByPk(student.id) });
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

        // Automatically assign subjects for the student's grade level and academic year using DB mapping
        try {
            const gradeLevel = student.grade_level || student.gradeLevel || '';
            const strand = student.strand || student.strand_choice || '';
            const candidates = [];

            // Priority: exact gradeLevel, then gradeLevel-strand if strand provided, then gradeKey variants
            candidates.push(gradeLevel);
            if (strand) candidates.push(`${gradeLevel}-${strand}`);
            // normalize spacing variants
            candidates.push(gradeLevel.replace(/\s*-\s*/g, '-'));

            // Query grade_subjects for any matching grade_key
            let matched = [];
            for (const gk of candidates) {
                if (!gk) continue;
                const rows = await GradeSubject.findAll({ where: { grade_key: gk }, include: [{ model: Subject, as: 'subject' }] });
                if (rows && rows.length) { matched = rows; break; }
            }

            if (matched.length) {
                const records = matched.map(r => ({ studentId: student.id, subject: r.subject.name, grade: '', schoolYear: student.academic_year || student.academicYear || '' }));
                await Academic.bulkCreate(records);
                console.log(`Assigned ${records.length} academic subject records to student ${student.id} using mapping ${matched[0].grade_key}`);
            } else {
                console.log(`No grade_subjects mapping found for student ${student.id} (grade: ${gradeLevel}, strand: ${strand}). No automatic subject assignment performed.`);
            }
        } catch (assignErr) {
            console.error('Failed to auto-assign subjects from DB mapping:', assignErr);
        }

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

// Return available terms (school years) for the authenticated student
exports.getTerms = async (req, res) => {
    try {
        const student = await Student.findOne({ where: { userId: req.user.id } });
        if (!student) return res.status(404).json({ error: 'Student profile not found' });

        // Find distinct schoolYear values from Academic records for this student
        const rows = await Academic.findAll({ where: { studentId: student.id }, attributes: ['schoolYear'], group: ['schoolYear'] });
        let terms = rows.map(r => ({ id: r.schoolYear, name: r.schoolYear }));

        // If no academic records, fall back to the student's academic_year field
        if (!terms || terms.length === 0) {
            if (student.academic_year) {
                terms = [{ id: student.academic_year, name: student.academic_year }];
            } else {
                // As a last resort, use current school year string
                const year = new Date().getFullYear();
                terms = [{ id: `${year}-${year+1}`, name: `${year}-${year+1}` }];
            }
        }

        res.json(terms);
    } catch (err) {
        console.error('Error fetching student terms:', err);
        res.status(500).json({ error: 'Failed to fetch terms' });
    }
};

// Return grades for a given term (schoolYear) for the authenticated student
exports.getGradesByTerm = async (req, res) => {
    try {
        const termId = req.params.termId; // expected to be schoolYear string
        const student = await Student.findOne({ where: { userId: req.user.id } });
        if (!student) return res.status(404).json({ error: 'Student profile not found' });

        const records = await Academic.findAll({ where: { studentId: student.id, schoolYear: termId } });

        // Build courses array
        const courses = records.map(r => ({
            id: r.id,
            code: r.subject.replace(/\s+/g, '-').toUpperCase().slice(0,8),
            name: r.subject,
            units: 3,
            grade: (r.grade === undefined || r.grade === null) ? '' : String(r.grade),
            remarks: ''
        }));

        // Simple GPA calculation: treat grades as numeric 0-100 then convert to 4.0 scale if possible
        let termGPA = 0;
        if (courses.length) {
            const numericGrades = courses.map(c => parseFloat(c.grade)).filter(g => !isNaN(g));
            if (numericGrades.length) {
                const avg = numericGrades.reduce((a,b) => a+b, 0) / numericGrades.length;
                // Map 0-100 -> 0.0-4.0
                termGPA = Math.max(0, Math.min(4, (avg / 100) * 4));
            }
        }

        // For cumulativeGPA, compute across all Academic records with numeric grades
        const allRecords = await Academic.findAll({ where: { studentId: student.id } });
        let cumulativeGPA = 0;
        const allNumeric = allRecords.map(r => parseFloat(r.grade)).filter(g => !isNaN(g));
        if (allNumeric.length) {
            const avgAll = allNumeric.reduce((a,b) => a+b, 0) / allNumeric.length;
            cumulativeGPA = Math.max(0, Math.min(4, (avgAll / 100) * 4));
        }

        res.json({ termGPA, cumulativeGPA, courses });
    } catch (err) {
        console.error('Error fetching grades for term:', err);
        res.status(500).json({ error: 'Failed to fetch grades' });
    }
};
