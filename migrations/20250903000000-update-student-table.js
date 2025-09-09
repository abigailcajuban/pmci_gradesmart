'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Students', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true
      },
      studentNumber: {
        type: Sequelize.STRING,
        unique: true,
        allowNull: false
      },
      firstName: {
        type: Sequelize.STRING,
        allowNull: false
      },
      middleName: {
        type: Sequelize.STRING,
        allowNull: true
      },
      lastName: {
        type: Sequelize.STRING,
        allowNull: false
      },
      suffix: {
        type: Sequelize.STRING,
        allowNull: true
      },
      gender: {
        type: Sequelize.ENUM('Male', 'Female'),
        allowNull: false
      },
      dateOfBirth: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      placeOfBirth: {
        type: Sequelize.STRING,
        allowNull: false
      },
      address: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      contactNumber: {
        type: Sequelize.STRING,
        allowNull: true
      },
      email: {
        type: Sequelize.STRING,
        allowNull: true,
        unique: true
      },
      educationLevel: {
        type: Sequelize.ENUM('Preschool', 'Elementary', 'Junior High School', 'Senior High School'),
        allowNull: false
      },
      gradeLevel: {
        type: Sequelize.STRING,
        allowNull: false
      },
      section: {
        type: Sequelize.STRING,
        allowNull: false
      },
      academicYear: {
        type: Sequelize.STRING,
        allowNull: false
      },
      fatherName: {
        type: Sequelize.STRING,
        allowNull: true
      },
      fatherOccupation: {
        type: Sequelize.STRING,
        allowNull: true
      },
      fatherContact: {
        type: Sequelize.STRING,
        allowNull: true
      },
      motherName: {
        type: Sequelize.STRING,
        allowNull: true
      },
      motherOccupation: {
        type: Sequelize.STRING,
        allowNull: true
      },
      motherContact: {
        type: Sequelize.STRING,
        allowNull: true
      },
      guardianName: {
        type: Sequelize.STRING,
        allowNull: false
      },
      guardianRelationship: {
        type: Sequelize.STRING,
        allowNull: false
      },
      guardianContact: {
        type: Sequelize.STRING,
        allowNull: false
      },
      emergencyContact: {
        type: Sequelize.STRING,
        allowNull: false
      },
      emergencyContactNumber: {
        type: Sequelize.STRING,
        allowNull: false
      },
      emergencyContactRelationship: {
        type: Sequelize.STRING,
        allowNull: false
      },
      enrollmentStatus: {
        type: Sequelize.ENUM('Enrolled', 'Not Enrolled', 'Transferred', 'Graduated'),
        defaultValue: 'Not Enrolled'
      },
      remarks: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      lastModifiedBy: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // Add indexes for common queries
    await queryInterface.addIndex('Students', ['educationLevel', 'gradeLevel']);
    await queryInterface.addIndex('Students', ['enrollmentStatus']);
    await queryInterface.addIndex('Students', ['studentNumber']);
    await queryInterface.addIndex('Students', ['lastName', 'firstName']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('Students');
  }
};
