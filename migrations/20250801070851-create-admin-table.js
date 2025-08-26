'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    try {
      // Check if admins table exists
      try {
        await queryInterface.describeTable('admins');
        console.log('Admins table already exists');
      } catch (error) {
        // Table doesn't exist, create it
        await queryInterface.createTable('admins', {
          id: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true
          },
          userId: {
            type: Sequelize.INTEGER,
            allowNull: false,
            references: {
              model: 'users',
              key: 'id'
            }
          },
          department: {
            type: Sequelize.STRING,
            allowNull: true
          },
          position: {
            type: Sequelize.STRING,
            allowNull: true
          },
          createdAt: {
            type: Sequelize.DATE,
            defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
          },
          updatedAt: {
            type: Sequelize.DATE,
            defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
          }
        });
        console.log('Created admins table');
      }

      // Get all admin users that don't have a record in admins table
      const [adminUsers] = await queryInterface.sequelize.query(`
        SELECT u.id 
        FROM users u 
        LEFT JOIN admins a ON u.id = a.userId 
        WHERE u.role = 'admin' AND a.id IS NULL
      `);

      // Insert records for admin users
      if (adminUsers.length > 0) {
        for (const user of adminUsers) {
          await queryInterface.sequelize.query(`
            INSERT INTO admins (userId, createdAt, updatedAt)
            VALUES (?, NOW(), NOW())
          `, {
            replacements: [user.id]
          });
        }
        console.log(`Migrated ${adminUsers.length} admin users`);
      }

      return Promise.resolve();
    } catch (error) {
      console.error('Migration failed:', error);
      return Promise.reject(error);
    }
  },

  down: async (queryInterface, Sequelize) => {
    try {
      await queryInterface.dropTable('admins');
      return Promise.resolve();
    } catch (error) {
      return Promise.reject(error);
    }
  }
};
