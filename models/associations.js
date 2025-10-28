const User = require('./User');
const Student = require('./Student');
const Teacher = require('./Teacher');
const Admin = require('./Admin');
const Request = require('./Request');
const Academic = require('./Academic');
const Subject = require('./Subject');
const GradeSubject = require('./GradeSubject');

// Define User-Student association (one-to-one)
User.hasOne(Student, {
    foreignKey: {
        name: 'userId',
        allowNull: true
    },
    onDelete: 'CASCADE'
});
Student.belongsTo(User, {
    foreignKey: {
        name: 'userId',
        allowNull: true
    }
});

// Define User-Teacher association (one-to-one)
User.hasOne(Teacher, {
    foreignKey: {
        name: 'userId',
        allowNull: true
    },
    onDelete: 'CASCADE'
});
Teacher.belongsTo(User, {
    foreignKey: {
        name: 'userId',
        allowNull: true
    }
});

// Define User-Admin association (one-to-one)
User.hasOne(Admin, {
    foreignKey: {
        name: 'userId',
        allowNull: true
    },
    onDelete: 'CASCADE'
});
Admin.belongsTo(User, {
    foreignKey: {
        name: 'userId',
        allowNull: true
    }
});

// User-Request association (one-to-many)
User.hasMany(Request, {
    foreignKey: {
        name: 'userId',
        allowNull: true
    },
    onDelete: 'SET NULL'
});
Request.belongsTo(User, {
    foreignKey: {
        name: 'userId',
        allowNull: true
    }
});

// Academic relations: Student has many Academic records
Student.hasMany(Academic, { foreignKey: 'studentId', onDelete: 'CASCADE' });
Academic.belongsTo(Student, { foreignKey: 'studentId' });





module.exports = {
    User,
    Student,
    Teacher,
    Admin,
    Request
};