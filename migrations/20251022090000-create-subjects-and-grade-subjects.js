"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('subjects', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: Sequelize.STRING, allowNull: false, unique: true },
      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updatedAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') }
    });

    await queryInterface.createTable('grade_subjects', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      grade_key: { type: Sequelize.STRING, allowNull: false },
      subject_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'subjects', key: 'id' }, onDelete: 'CASCADE' },
      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updatedAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') }
    });

    // Seed subjects and grade_subjects using the mapping provided by the admin
    const gradeMap = {
      "Nursery": ["Reading","English","Mathematics","Science","Filipino"],
      "Grade 1": ["Reading and Literacy","Language","Mathematics","Makabansa","GMRC"],
      "Grade 2": ["English","Filipino","GMRC","Makabansa","Mathematics"],
      "Grade 3": ["English","Filipino","Science","Araling Panlipunan","MAPEH","GMRC","Mathematics"],
      "Grade 4": ["English","Filipino","Science","Araling Panlipunan","MAPEH","GMRC","Mathematics","TLE"],
      "Grade 5": ["English","Filipino","Science","Araling Panlipunan","MAPEH","GMRC","Mathematics","TLE"],
      "Grade 6": ["English","Filipino","Science","Araling Panlipunan","MAPEH","GMRC","Mathematics","TLE"],
      "Grade 7": ["English","Filipino","Science","Araling Panlipunan","MAPEH","GMRC","Mathematics","TLE"],
      "Grade 8": ["English","Filipino","Science","Araling Panlipunan","MAPEH","GMRC","Mathematics","TLE"],
      "Grade 9": ["English","Filipino","Science","Araling Panlipunan","MAPEH","GMRC","Mathematics","TLE"],
      "Grade 10": ["English","Filipino","Science","Araling Panlipunan","MAPEH","GMRC","Mathematics","TLE"],
      "Grade 11-GAS": ["Earth and Life","Organizational Management","Personal Development","Komunikasyon at Pananaliksik","Introduction to Philosophy","General Biology","Oral Communication","HOPE 1","General Mathematics"],
      "Grade 11-ABM": ["Earth and Life","Organizational Management","Personal Development","Komunikasyon at Pananaliksik","Introduction to Philosophy","Business Math","Oral Communication","HOPE 1","General Mathematics"],
      "Grade 12-GAS": ["Philippine Politics","21st Century","Contemporary Arts","Pagsulat sa Filipino","Research","HOPE 3","Creative Writing","Physical Science","Entrepreneurship"],
      "Grade 12-ABM": ["Business Finance","21st Century","Contemporary Arts","Pagsulat sa Filipino","Research","HOPE 3","Physical Science","Fundamentals of ABM","Entrepreneurship"]
    };

    // Flatten unique subjects
    const uniqueSubjects = Array.from(new Set(Object.values(gradeMap).flat()));

    // Insert subjects
    const subjectInserts = uniqueSubjects.map(name => ({ name, createdAt: new Date(), updatedAt: new Date() }));
    await queryInterface.bulkInsert('subjects', subjectInserts);

    // Query inserted subjects to build grade_subjects entries
    const subjectsRows = await queryInterface.sequelize.query(`SELECT id, name FROM subjects`, { type: queryInterface.sequelize.QueryTypes.SELECT });
    const nameToId = {};
    subjectsRows.forEach(r => { nameToId[r.name] = r.id; });

    const gradeSubjectInserts = [];
    Object.entries(gradeMap).forEach(([gradeKey, subjects]) => {
      subjects.forEach(sub => {
        const sid = nameToId[sub];
        if (sid) gradeSubjectInserts.push({ grade_key: gradeKey, subject_id: sid, createdAt: new Date(), updatedAt: new Date() });
      });
    });

    if (gradeSubjectInserts.length) {
      await queryInterface.bulkInsert('grade_subjects', gradeSubjectInserts);
    }
  },

  async down(queryInterface /* Sequelize */) {
    await queryInterface.bulkDelete('grade_subjects', null, {});
    await queryInterface.bulkDelete('subjects', null, {});
    await queryInterface.dropTable('grade_subjects');
    await queryInterface.dropTable('subjects');
  }
};
