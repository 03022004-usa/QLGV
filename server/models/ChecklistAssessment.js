const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ChecklistAssessment = sequelize.define('ChecklistAssessment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  checklist_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'checklists', key: 'id' },
  },
  student_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'class_students', key: 'id' },
  },
  checks: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'JSON object: { item_id: true/false }',
  },
  teacher_note: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'checklist_assessments',
});

module.exports = ChecklistAssessment;
