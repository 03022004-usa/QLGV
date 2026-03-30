const sequelize = require('../config/database');
const User = require('./User');
const Class = require('./Class');
const ClassStudent = require('./ClassStudent');
const GradeSheet = require('./GradeSheet');
const GradeRecord = require('./GradeRecord');
const Rubric = require('./Rubric');
const RubricCriteria = require('./RubricCriteria');
const RubricAssessment = require('./RubricAssessment');
const QuestionAnalysis = require('./QuestionAnalysis');
const Checklist = require('./Checklist');
const ChecklistItem = require('./ChecklistItem');
const ChecklistAssessment = require('./ChecklistAssessment');
const SystemLog = require('./SystemLog');
const Notification = require('./Notification');
const Report = require('./Report');
const SystemConfig = require('./SystemConfig');

// User - Class
User.hasMany(Class, { foreignKey: 'teacher_id', as: 'classes' });
Class.belongsTo(User, { foreignKey: 'teacher_id', as: 'teacher' });

// Class - ClassStudent
Class.hasMany(ClassStudent, { foreignKey: 'class_id', as: 'students' });
ClassStudent.belongsTo(Class, { foreignKey: 'class_id', as: 'class' });

// Class - GradeSheet
Class.hasMany(GradeSheet, { foreignKey: 'class_id', as: 'gradeSheets' });
GradeSheet.belongsTo(Class, { foreignKey: 'class_id', as: 'class' });

// GradeSheet - GradeRecord
GradeSheet.hasMany(GradeRecord, { foreignKey: 'sheet_id', as: 'records' });
GradeRecord.belongsTo(GradeSheet, { foreignKey: 'sheet_id', as: 'sheet' });

// ClassStudent - GradeRecord
ClassStudent.hasMany(GradeRecord, { foreignKey: 'student_id', as: 'grades' });
GradeRecord.belongsTo(ClassStudent, { foreignKey: 'student_id', as: 'student' });

// User - Rubric
User.hasMany(Rubric, { foreignKey: 'teacher_id', as: 'rubrics' });
Rubric.belongsTo(User, { foreignKey: 'teacher_id', as: 'teacher' });

// Class - Rubric
Class.hasMany(Rubric, { foreignKey: 'class_id', as: 'rubrics' });
Rubric.belongsTo(Class, { foreignKey: 'class_id', as: 'class' });

// Rubric - RubricCriteria
Rubric.hasMany(RubricCriteria, { foreignKey: 'rubric_id', as: 'criteria' });
RubricCriteria.belongsTo(Rubric, { foreignKey: 'rubric_id', as: 'rubric' });

// GradeSheet - QuestionAnalysis
GradeSheet.hasMany(QuestionAnalysis, { foreignKey: 'sheet_id', as: 'questions' });
QuestionAnalysis.belongsTo(GradeSheet, { foreignKey: 'sheet_id', as: 'sheet' });

// Rubric - RubricAssessment
Rubric.hasMany(RubricAssessment, { foreignKey: 'rubric_id', as: 'assessments' });
RubricAssessment.belongsTo(Rubric, { foreignKey: 'rubric_id', as: 'rubric' });

// ClassStudent - RubricAssessment
ClassStudent.hasMany(RubricAssessment, { foreignKey: 'student_id', as: 'rubricAssessments' });
RubricAssessment.belongsTo(ClassStudent, { foreignKey: 'student_id', as: 'student' });

// User - Checklist
User.hasMany(Checklist, { foreignKey: 'teacher_id', as: 'checklists' });
Checklist.belongsTo(User, { foreignKey: 'teacher_id', as: 'teacher' });

// Class - Checklist
Class.hasMany(Checklist, { foreignKey: 'class_id', as: 'checklists' });
Checklist.belongsTo(Class, { foreignKey: 'class_id', as: 'class' });

// Checklist - ChecklistItem
Checklist.hasMany(ChecklistItem, { foreignKey: 'checklist_id', as: 'items' });
ChecklistItem.belongsTo(Checklist, { foreignKey: 'checklist_id', as: 'checklist' });

// Checklist - ChecklistAssessment
Checklist.hasMany(ChecklistAssessment, { foreignKey: 'checklist_id', as: 'assessments' });
ChecklistAssessment.belongsTo(Checklist, { foreignKey: 'checklist_id', as: 'checklist' });

// ClassStudent - ChecklistAssessment
ClassStudent.hasMany(ChecklistAssessment, { foreignKey: 'student_id', as: 'checklistAssessments' });
ChecklistAssessment.belongsTo(ClassStudent, { foreignKey: 'student_id', as: 'student' });

// User - SystemLog
User.hasMany(SystemLog, { foreignKey: 'user_id', as: 'logs' });
SystemLog.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User - Notification
User.hasMany(Notification, { foreignKey: 'created_by', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

// User - Report
User.hasMany(Report, { foreignKey: 'reporter_id', as: 'reports' });
Report.belongsTo(User, { foreignKey: 'reporter_id', as: 'reporter' });

module.exports = {
  sequelize,
  User,
  Class,
  ClassStudent,
  GradeSheet,
  GradeRecord,
  Rubric,
  RubricCriteria,
  SystemLog,
  Notification,
  Report,
  RubricAssessment,
  QuestionAnalysis,
  Checklist,
  ChecklistItem,
  ChecklistAssessment,
  SystemConfig,
};
