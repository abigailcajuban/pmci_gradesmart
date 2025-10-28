const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Subject = require('./Subject');

const GradeSubject = sequelize.define('GradeSubject', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  grade_key: { type: DataTypes.STRING, allowNull: false },
  subject_id: { type: DataTypes.INTEGER, allowNull: false }
}, { timestamps: true, tableName: 'grade_subjects' });

GradeSubject.belongsTo(Subject, { foreignKey: 'subject_id', as: 'subject' });

module.exports = GradeSubject;
