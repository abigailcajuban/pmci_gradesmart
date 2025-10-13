const sequelize = require('../config/database');
const bcrypt = require('bcryptjs');

function generateRandomString(len = 10) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let out = '';
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}
const Student = require('../models/Student');
const User = require('../models/User');

(async () => {
  try {
    await sequelize.authenticate();
    console.log('DB connected');

    // Ensure DB tables reflect model changes in dev (will alter table if needed)
    await sequelize.sync({ alter: true });
    console.log('DB synced (alter)');

    const t = await sequelize.transaction();
    try {
      const payload = {
        student_number: `T-${Date.now()}`,
        first_name: 'TestFirst',
        middle_name: 'M',
        last_name: 'TestLast',
        gender: 'Male',
        date_of_birth: '2015-01-01',
        place_of_birth: 'City',
        address: '',
        contact_number: null,
        email: `test+${Date.now()}@example.com`,
        education_level: 'Elementary',
        grade_level: 'Grade 1',
        section: 'TestSection',
        academic_year: '2025-2026',
        remarks: null,
        enrollment_status: 'Enrolled'
      };

      let createdUser = null;
      let plainPassword = null;
      if (payload.email) {
        plainPassword = generateRandomString(10);
        const hashed = await bcrypt.hash(plainPassword, 10);
        createdUser = await User.create({
          username: `testuser${Date.now()}`,
          name: `${payload.first_name} ${payload.last_name}`,
          email: payload.email,
          password: hashed,
          role: 'student'
        }, { transaction: t });
        payload.userId = createdUser.id;
      } else {
        payload.userId = null;
      }

      const newStudent = await Student.create(payload, { transaction: t });
      await t.commit();
      console.log('Created student and user (if any):', newStudent.id, createdUser ? createdUser.username : null, 'plain pw:', plainPassword);
    } catch (err) {
      await t.rollback();
      throw err;
    }
  } catch (err) {
    console.error('Test create failed:', err);
  } finally {
    process.exit(0);
  }
})();
