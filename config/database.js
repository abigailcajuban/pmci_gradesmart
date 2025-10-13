const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('gradesmart_db', 'root', 'RacasaBeneras26', {
  host: 'localhost',
  dialect: 'mysql',
  logging: console.log, // Enable logging
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
});

// Test the connection
sequelize.authenticate()
  .then(() => {
    console.log('Database connection has been established successfully.');
  })
  .catch(err => {
    console.error('Unable to connect to the database:', err);
  });

module.exports = sequelize;
