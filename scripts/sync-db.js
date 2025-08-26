require('dotenv').config();
const path = require('path');
const sequelize = require('../config/database');

async function syncDatabase() {
  try {
    // Force sync in development only
    await sequelize.sync({ alter: true });
    console.log('Database synchronized successfully.');

    // Verify the columns exist
    const [results] = await sequelize.query('DESCRIBE Users');
    console.log('Table structure:', results);

    process.exit(0);
  } catch (error) {
    console.error('Error synchronizing database:', error);
    process.exit(1);
  }
}

syncDatabase();
