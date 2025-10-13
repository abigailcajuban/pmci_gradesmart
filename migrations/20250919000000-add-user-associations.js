'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add userId column to Students table
    await queryInterface.addColumn('Students', 'userId', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'Users',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });

    // Add userId column to Teachers table
    await queryInterface.addColumn('Teachers', 'userId', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'Users',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Remove userId column from Students table
    await queryInterface.removeColumn('Students', 'userId');
    
    // Remove userId column from Teachers table
    await queryInterface.removeColumn('Teachers', 'userId');
  }
};