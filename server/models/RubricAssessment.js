const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const RubricAssessment = sequelize.define('RubricAssessment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  rubric_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'rubrics', key: 'id' },
  },
  student_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'class_students', key: 'id' },
  },
  scores: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'JSON object: { criteria_id: { score, level_index } }',
  },
  total_score: {
    type: DataTypes.FLOAT,
    allowNull: true,
  },
  auto_suggestions: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  teacher_note: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'rubric_assessments',
});

module.exports = RubricAssessment;
