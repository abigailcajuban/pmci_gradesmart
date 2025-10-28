const { Sequelize } = require('sequelize');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');

// Helper function to determine education level
function getEducationLevel(gradeLevel) {
    if (gradeLevel && gradeLevel.match(/^(Nursery|Kindergarten|Preparatory)$/)) {
        return 'Preschool';
    } else if (gradeLevel && gradeLevel.match(/^Grade [1-6]$/)) {
        return 'Elementary';
    } else if (gradeLevel && gradeLevel.match(/^Grade [7-9]$/)) {
        return 'Junior High School';
    } else if (gradeLevel && gradeLevel.match(/^Grade 1[0-2]$/)) {
        return 'Senior High School';
    }
    return 'Other';
}

// Get enrollment statistics by grade level and section
exports.getEnrollmentStats = async (req, res) => {
    try {
        const enrollmentStats = await Student.findAll({
            attributes: [
                'grade_level',
                'section',
                [Sequelize.fn('COUNT', Sequelize.col('id')), 'studentCount'],
                [Sequelize.fn('COUNT', Sequelize.literal("CASE WHEN gender = 'Male' THEN 1 END")), 'maleCount'],
                [Sequelize.fn('COUNT', Sequelize.literal("CASE WHEN gender = 'Female' THEN 1 END")), 'femaleCount']
            ],
            where: {
                enrollment_status: 'Enrolled'
            },
            group: ['grade_level', 'section'],
            order: [
                [Sequelize.literal(`CASE 
                    WHEN grade_level = 'Nursery' THEN 1
                    WHEN grade_level = 'Kindergarten' THEN 2
                    WHEN grade_level = 'Preparatory' THEN 3
                    WHEN grade_level LIKE 'Grade%' THEN CAST(SUBSTRING(grade_level, 6) AS INTEGER) + 3
                END`), 'ASC'],
                ['section', 'ASC']
            ]
        });

        // Look up assigned teacher for each grade/section in parallel
        const statsPromises = enrollmentStats.map(async (stat) => {
            const assignedTeacher = await Teacher.findOne({
                where: {
                    assigned_grade: stat.grade_level,
                    assigned_section: stat.section
                },
                attributes: ['id', 'firstName', 'lastName', 'title', 'specialization']
            });

            return {
                gradeLevel: stat.grade_level,
                section: stat.section,
                totalStudents: parseInt(stat.get('studentCount')),
                maleStudents: parseInt(stat.get('maleCount')),
                femaleStudents: parseInt(stat.get('femaleCount')),
                teacher: assignedTeacher ? {
                    name: `${assignedTeacher.title || ''} ${assignedTeacher.firstName} ${assignedTeacher.lastName}`.trim(),
                    specialization: assignedTeacher.specialization || '',
                    id: assignedTeacher.id
                } : null
            };
        });

        const resolvedStats = await Promise.all(statsPromises);

        const groupedStats = resolvedStats.reduce((acc, stat) => {
            const educationLevel = getEducationLevel(stat.gradeLevel);
            if (!acc[educationLevel]) acc[educationLevel] = [];
            acc[educationLevel].push(stat);
            return acc;
        }, {});

        const totals = Object.keys(groupedStats).reduce((acc, level) => {
            acc[level] = {
                totalStudents: groupedStats[level].reduce((sum, s) => sum + s.totalStudents, 0),
                maleStudents: groupedStats[level].reduce((sum, s) => sum + s.maleStudents, 0),
                femaleStudents: groupedStats[level].reduce((sum, s) => sum + s.femaleStudents, 0),
                sections: groupedStats[level].length
            };
            return acc;
        }, {});

        res.json({ enrollmentByLevel: groupedStats, totals });
    } catch (error) {
        console.error('Error fetching enrollment statistics:', error);
        res.status(500).json({ error: 'Failed to fetch enrollment statistics' });
    }
};