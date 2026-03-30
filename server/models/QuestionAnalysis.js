const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const QuestionAnalysis = sequelize.define('QuestionAnalysis', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  sheet_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'grade_sheets', key: 'id' },
  },
  question_number: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  correct_answer: {
    type: DataTypes.STRING(10),
    allowNull: false,
  },
  answers: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'JSON object: { A: count, B: count, C: count, D: count }',
  },
  total_responses: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
}, {
  tableName: 'question_analyses',
});

module.exports = QuestionAnalysis;
