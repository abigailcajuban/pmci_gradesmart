const { DataTypes } = require('sequelize');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('Teachers', 'title', {
      type: DataTypes.STRING,
      allowNull: true
    });

    await queryInterface.addColumn('Teachers', 'specialization', {
      type: DataTypes.STRING,
      allowNull: true
    });

    await queryInterface.addColumn('Teachers', 'assigned_grade', {
      type: DataTypes.STRING,
      allowNull: true
    });

    await queryInterface.addColumn('Teachers', 'assigned_section', {
      type: DataTypes.STRING,
      allowNull: true
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('Teachers', 'title');
    await queryInterface.removeColumn('Teachers', 'specialization');
    await queryInterface.removeColumn('Teachers', 'assigned_grade');
    await queryInterface.removeColumn('Teachers', 'assigned_section');
  }
};