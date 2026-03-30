const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ClassStudent = sequelize.define('ClassStudent', {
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
  student_name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  student_code: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
}, {
  tableName: 'class_students',
});

module.exports = ClassStudent;
