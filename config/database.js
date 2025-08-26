const { Sequelize } = require('sequelize');
const sequelize = new Sequelize('gradesmart_db', 'root', 'RacasaBeneras26', {
  host: 'localhost',
  dialect: 'mysql',
});

module.exports = sequelize;
