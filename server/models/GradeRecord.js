const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const GradeRecord = sequelize.define('GradeRecord', {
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
  student_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'class_students', key: 'id' },
  },
  score: {
    type: DataTypes.FLOAT,
    allowNull: true,
  },
}, {
  tableName: 'grade_records',
});

module.exports = GradeRecord;
