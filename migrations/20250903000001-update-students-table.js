'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // First, drop the existing students table
    await queryInterface.dropTable('students');

    // Create the students table with all required fields
    await queryInterface.createTable('students', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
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
      chineseName: {
        type: Sequelize.STRING,
        allowNull: true,
        comment: 'Student\'s Chinese name'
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
      // Parent Information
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
      // Guardian Information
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
      // Status Information
      enrollmentStatus: {
        type: Sequelize.ENUM('Enrolled', 'Not Enrolled', 'Transferred', 'Graduated'),
        defaultValue: 'Not Enrolled'
      },
      remarks: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      // Timestamps
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // Add indexes for better performance
    await queryInterface.addIndex('students', ['studentNumber']);
    await queryInterface.addIndex('students', ['lastName', 'firstName']);
    await queryInterface.addIndex('students', ['gradeLevel', 'section']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('students');
  }
};
