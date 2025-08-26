'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Check if users table has userId column
    try {
      const hasUserId = await queryInterface.describeTable('users');
      if (!hasUserId.id) {
        await queryInterface.addColumn('users', 'id', {
          type: Sequelize.INTEGER,
          primaryKey: true,
          autoIncrement: true
        });
      }
    } catch (error) {
      console.error('Error checking users table:', error);
    }

    // Create the students table if it doesn't exist
    await queryInterface.createTable('students', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        unique: true,
        references: {
          model: 'users',
          key: 'id'
        }
      },
      firstName: {
        type: Sequelize.STRING,
        allowNull: true
      },
      lastName: {
        type: Sequelize.STRING,
        allowNull: true
      },
      gradeLevel: {
        type: Sequelize.STRING,
        allowNull: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    }, {
      force: false
    });

    // Then migrate existing student users
    const [users] = await queryInterface.sequelize.query(
      `SELECT id FROM users WHERE role = 'student'`
    );

    if (users.length > 0) {
      const studentRecords = users.map(user => ({
        userId: user.id,
        createdAt: new Date(),
        updatedAt: new Date()
      }));

      // Use upsert to avoid duplicate key errors
      for (const record of studentRecords) {
        await queryInterface.sequelize.query(
          `INSERT INTO students (userId, createdAt, updatedAt) 
           VALUES (:userId, :createdAt, :updatedAt)
           ON DUPLICATE KEY UPDATE updatedAt = :updatedAt`,
          {
            replacements: record,
            type: queryInterface.sequelize.QueryTypes.INSERT
          }
        );
      }
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('students', null, {});
    await queryInterface.dropTable('students');
  }
};
