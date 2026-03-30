const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Rubric = sequelize.define('Rubric', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  teacher_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'users', key: 'id' },
  },
  class_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: 'classes', key: 'id' },
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'rubrics',
});

module.exports = Rubric;
