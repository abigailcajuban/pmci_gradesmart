'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('students', 'chineseName', {
      type: Sequelize.STRING,
      allowNull: true,
      comment: 'Student\'s Chinese name'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('students', 'chineseName');
  }
};
