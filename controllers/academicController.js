const Academic = require('../models/Academic');
const Subject = require('../models/Subject');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const GradeSubject = require('../models/GradeSubject');
const AcademicEvent = require('../models/AcademicEvent');
const { Sequelize } = require('sequelize');
const { Op } = Sequelize;

// Get department statistics
exports.getDepartmentStats = async (req, res) => {
    try {
        const departments = await GradeSubject.findAll({
            attributes: [
                'department',
                [Sequelize.fn('COUNT', Sequelize.col('id')), 'totalCourses'],
                [Sequelize.fn('COUNT', Sequelize.col('Subject.id')), 'totalStudents']
            ],
            include: [{
                model: Subject,
                attributes: []
            }],
            group: ['department']
        });

        res.json({ departments: departments.map(d => ({
            id: d.id,
            name: d.department,
            departmentHead: d.departmentHead,
            totalCourses: d.get('totalCourses'),
            totalStudents: d.get('totalStudents')
        })) });
    } catch (error) {
        console.error('Error fetching department stats:', error);
        res.status(500).json({ error: 'Failed to fetch department statistics' });
    }
};

// Get course statistics
exports.getCourseStats = async (req, res) => {
    try {
        const courses = await Subject.findAll({
            include: [{
                model: Student,
                attributes: []
            }],
            attributes: [
                'id',
                'name',
                'units',
                'instructorId',
                [Sequelize.fn('COUNT', Sequelize.col('Students.id')), 'enrolledStudents']
            ],
            group: ['Subject.id']
        });

        res.json({ courses: await Promise.all(courses.map(async c => ({
            id: c.id,
            name: c.name,
            units: c.units,
            enrolledStudents: c.get('enrolledStudents'),
            instructor: await Teacher.findByPk(c.instructorId).then(t => t ? `${t.firstName} ${t.lastName}` : 'TBA')
        }))) });
    } catch (error) {
        console.error('Error fetching course stats:', error);
        res.status(500).json({ error: 'Failed to fetch course statistics' });
    }
};

// Get academic calendar
exports.getAcademicCalendar = async (req, res) => {
    try {
        const academicEvents = await AcademicEvent.findAll({
            where: {
                date: {
                    [Op.gte]: new Date()
                }
            },
            order: [['date', 'ASC']]
        });

        res.json(academicEvents);
    } catch (error) {
        console.error('Error fetching academic calendar:', error);
        res.status(500).json({ error: 'Failed to fetch academic calendar' });
    }
};

// Get all academic records
exports.getAllAcademics = async (req, res) => {
  try {
    const academics = await Academic.findAll();
    res.json(academics);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch academic records' });
  }
};

// Create a new academic record
exports.createAcademic = async (req, res) => {
  try {
    const academic = await Academic.create(req.body);
    res.status(201).json(academic);
  } catch (err) {
    res.status(400).json({ error: 'Failed to create academic record' });
  }
};

// Get an academic record by ID
exports.getAcademicById = async (req, res) => {
  try {
    const academic = await Academic.findByPk(req.params.id);
    if (!academic) return res.status(404).json({ error: 'Academic record not found' });
    res.json(academic);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch academic record' });
  }
};

// Update an academic record
exports.updateAcademic = async (req, res) => {
  try {
    const academic = await Academic.findByPk(req.params.id);
    if (!academic) return res.status(404).json({ error: 'Academic record not found' });
    await academic.update(req.body);
    res.json(academic);
  } catch (err) {
    res.status(400).json({ error: 'Failed to update academic record' });
  }
};

// Delete an academic record
exports.deleteAcademic = async (req, res) => {
  try {
    const academic = await Academic.findByPk(req.params.id);
    if (!academic) return res.status(404).json({ error: 'Academic record not found' });
    await academic.destroy();
    res.json({ message: 'Academic record deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete academic record' });
  }
};
