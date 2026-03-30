const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const GradeSheet = sequelize.define('GradeSheet', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  class_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'classes', key: 'id' },
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  type: {
    type: DataTypes.ENUM('15min', '1period', 'midterm', 'final', 'other'),
    defaultValue: 'other',
  },
  max_score: {
    type: DataTypes.FLOAT,
    defaultValue: 10,
  },
  file_name: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
}, {
  tableName: 'grade_sheets',
});

module.exports = GradeSheet;
