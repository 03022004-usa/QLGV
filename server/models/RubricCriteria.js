const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const RubricCriteria = sequelize.define('RubricCriteria', {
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
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  max_score: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  levels: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'JSON array of {level, description, score}',
  },
  sort_order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
}, {
  tableName: 'rubric_criteria',
});

module.exports = RubricCriteria;
