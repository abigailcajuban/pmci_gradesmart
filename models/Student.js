const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Student = sequelize.define('Student', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  student_number: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  first_name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  middle_name: {
    type: DataTypes.STRING,
    allowNull: true
  },
  last_name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  suffix: {
    type: DataTypes.STRING,
    allowNull: true
  },
  chinese_name: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Student\'s Chinese name'
  },
  gender: {
    type: DataTypes.ENUM('Male', 'Female'),
    allowNull: false
  },
  date_of_birth: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  place_of_birth: {
    type: DataTypes.STRING,
    allowNull: false
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  contact_number: {
    type: DataTypes.STRING,
    allowNull: true
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  education_level: {
    type: DataTypes.ENUM('Preschool', 'Elementary', 'Junior High School', 'Senior High School'),
    allowNull: false
  },
  grade_level: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isValidGradeLevel(value) {
        const validGrades = {
          'Preschool': ['Nursery', 'Kindergarten', 'Preparatory'],
          'Elementary': ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6'],
          'Junior High School': ['Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'],
          'Senior High School': ['Grade 11', 'Grade 12']
        };
        const level = this.getDataValue('educationLevel');
        if (!validGrades[level] || !validGrades[level].includes(value)) {
          throw new Error('Invalid grade level for the selected education level');
        }
      }
    }
  },
  section: {
    type: DataTypes.STRING,
    allowNull: false
  },
  academic_year: {
    type: DataTypes.STRING,
    allowNull: false
  },
  father_name: {
    type: DataTypes.STRING,
    allowNull: true
  },
  father_occupation: {
    type: DataTypes.STRING,
    allowNull: true
  },
  father_contact: {
    type: DataTypes.STRING,
    allowNull: true
  },
  mother_name: {
    type: DataTypes.STRING,
    allowNull: true
  },
  mother_occupation: {
    type: DataTypes.STRING,
    allowNull: true
  },
  mother_contact: {
    type: DataTypes.STRING,
    allowNull: true
  },
  guardian_name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  guardian_relationship: {
    type: DataTypes.STRING,
    allowNull: false
  },
  guardian_contact: {
    type: DataTypes.STRING,
    allowNull: false
  },
  enrollment_status: {
    type: DataTypes.ENUM('Enrolled', 'Not Enrolled', 'Transferred', 'Graduated'),
    defaultValue: 'Not Enrolled'
  },
  remarks: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'students',
  timestamps: true
});

module.exports = Student;
