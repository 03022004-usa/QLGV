const router = require('express').Router();
const adminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middlewares/auth');

router.use(authenticate, authorize('admin'));

// Dashboard
router.get('/dashboard', adminController.getDashboard);

// Quản lý người dùng
router.get('/users', adminController.getUsers);
router.put('/users/:id/toggle-status', adminController.toggleUserStatus);
router.put('/users/:id/role', adminController.changeUserRole);

// Báo cáo
router.get('/reports', adminController.getReports);
router.put('/reports/:id', adminController.updateReport);

// Cấu hình
router.get('/configs', adminController.getConfigs);
router.put('/configs', adminController.updateConfig);

// Log
router.get('/logs', adminController.getLogs);

// Thống kê
router.get('/stats', adminController.getSystemStats);

// Thông báo
router.get('/notifications', adminController.getNotifications);
router.post('/notifications', adminController.createNotification);
router.delete('/notifications/:id', adminController.deleteNotification);

module.exports = router;
