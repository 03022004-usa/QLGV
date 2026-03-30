const { Op } = require('sequelize');
const { User, Class, GradeSheet, SystemLog, Notification, Report, SystemConfig } = require('../models');
const sequelize = require('../config/database');

// Dashboard tổng quan
exports.getDashboard = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const activeUsers = await User.count({ where: { status: 'active' } });
    const totalTeachers = await User.count({ where: { role: 'teacher' } });
    const totalClasses = await Class.count({ where: { status: 'active' } });
    const totalGradeSheets = await GradeSheet.count();

    const recentLogins = await SystemLog.findAll({
      where: { action: 'LOGIN' },
      order: [['created_at', 'DESC']],
      limit: 10,
      include: [{ model: User, as: 'user', attributes: ['id', 'full_name', 'email'] }],
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const onlineToday = await SystemLog.count({
      where: { action: 'LOGIN', created_at: { [Op.gte]: today } },
      col: 'user_id',
      distinct: true,
    });

    res.json({
      stats: { totalUsers, activeUsers, totalTeachers, totalClasses, totalGradeSheets, onlineToday },
      recentLogins,
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Quản lý tài khoản
exports.getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, role, status } = req.query;
    const where = {};

    if (search) {
      where[Op.or] = [
        { full_name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ];
    }
    if (role) where.role = role;
    if (status) where.status = status;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { count, rows } = await User.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset,
    });

    res.json({
      users: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Kích hoạt / vô hiệu hóa tài khoản
exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    if (user.id === req.user.id) return res.status(400).json({ message: 'Không thể thay đổi trạng thái tài khoản của chính mình' });

    user.status = user.status === 'active' ? 'inactive' : 'active';
    await user.save();

    res.json({ message: `Đã ${user.status === 'active' ? 'kích hoạt' : 'vô hiệu hóa'} tài khoản`, user });
  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Phân quyền
exports.changeUserRole = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    if (user.id === req.user.id) return res.status(400).json({ message: 'Không thể thay đổi vai trò của chính mình' });

    const { role } = req.body;
    if (!['admin', 'teacher'].includes(role)) {
      return res.status(400).json({ message: 'Vai trò không hợp lệ' });
    }

    user.role = role;
    await user.save();

    res.json({ message: 'Đã cập nhật vai trò', user });
  } catch (error) {
    console.error('Change user role error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Quản lý báo cáo
exports.getReports = async (req, res) => {
  try {
    const { status = 'pending', page = 1, limit = 20 } = req.query;
    const where = {};
    if (status !== 'all') where.status = status;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { count, rows } = await Report.findAndCountAll({
      where,
      include: [{ model: User, as: 'reporter', attributes: ['id', 'full_name', 'email'] }],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset,
    });

    res.json({
      reports: rows,
      pagination: { total: count, page: parseInt(page), limit: parseInt(limit), totalPages: Math.ceil(count / parseInt(limit)) },
    });
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

exports.updateReport = async (req, res) => {
  try {
    const report = await Report.findByPk(req.params.id);
    if (!report) return res.status(404).json({ message: 'Không tìm thấy báo cáo' });

    const { status, admin_note } = req.body;
    if (status) report.status = status;
    if (admin_note !== undefined) report.admin_note = admin_note;
    await report.save();

    res.json({ message: 'Đã cập nhật báo cáo', report });
  } catch (error) {
    console.error('Update report error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Cấu hình hệ thống
exports.getConfigs = async (req, res) => {
  try {
    const configs = await SystemConfig.findAll();
    res.json({ configs });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

exports.updateConfig = async (req, res) => {
  try {
    const { key, value, description } = req.body;
    const [config] = await SystemConfig.upsert({ key, value, description });
    res.json({ message: 'Đã cập nhật cấu hình', config });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Nhật ký hệ thống
exports.getLogs = async (req, res) => {
  try {
    const { page = 1, limit = 50, action, user_id, from, to } = req.query;
    const where = {};

    if (action) where.action = action;
    if (user_id) where.user_id = user_id;
    if (from || to) {
      where.created_at = {};
      if (from) where.created_at[Op.gte] = new Date(from);
      if (to) where.created_at[Op.lte] = new Date(to);
    }

    // Chỉ lấy log trong 90 ngày
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
    if (!where.created_at) where.created_at = {};
    where.created_at[Op.gte] = where.created_at[Op.gte] || ninetyDaysAgo;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { count, rows } = await SystemLog.findAndCountAll({
      where,
      include: [{ model: User, as: 'user', attributes: ['id', 'full_name', 'email'] }],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset,
    });

    res.json({
      logs: rows,
      pagination: { total: count, page: parseInt(page), limit: parseInt(limit), totalPages: Math.ceil(count / parseInt(limit)) },
    });
  } catch (error) {
    console.error('Get logs error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Thống kê toàn hệ thống
exports.getSystemStats = async (req, res) => {
  try {
    const usersByRole = await User.findAll({
      attributes: ['role', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
      group: ['role'],
    });

    const classesPerTeacher = await Class.findAll({
      attributes: ['teacher_id', [sequelize.fn('COUNT', sequelize.col('Class.id')), 'class_count']],
      include: [{ model: User, as: 'teacher', attributes: ['id', 'full_name', 'school'] }],
      where: { status: 'active' },
      group: ['teacher_id', 'teacher.id', 'teacher.full_name', 'teacher.school'],
      order: [[sequelize.fn('COUNT', sequelize.col('Class.id')), 'DESC']],
      limit: 10,
    });

    res.json({ usersByRole, classesPerTeacher });
  } catch (error) {
    console.error('System stats error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Thông báo hệ thống
exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.findAll({
      include: [{ model: User, as: 'creator', attributes: ['id', 'full_name'] }],
      order: [['created_at', 'DESC']],
    });
    res.json({ notifications });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

exports.createNotification = async (req, res) => {
  try {
    const { title, content, target_role } = req.body;
    const notification = await Notification.create({
      title,
      content,
      target_role: target_role || 'all',
      created_by: req.user.id,
    });
    res.status(201).json({ message: 'Đã tạo thông báo', notification });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

exports.deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findByPk(req.params.id);
    if (!notification) return res.status(404).json({ message: 'Không tìm thấy thông báo' });
    await notification.destroy();
    res.json({ message: 'Đã xóa thông báo' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};
