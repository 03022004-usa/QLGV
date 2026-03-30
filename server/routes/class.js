const router = require('express').Router();
const classController = require('../controllers/classController');
const { authenticate, authorize } = require('../middlewares/auth');

router.use(authenticate, authorize('teacher', 'admin'));

router.get('/', classController.getClasses);
router.get('/:id', classController.getClassDetail);
router.post('/', classController.createClass);
router.put('/:id', classController.updateClass);
router.put('/:id/archive', classController.archiveClass);
router.post('/:id/students', classController.addStudents);
router.delete('/students/:studentId', classController.removeStudent);

module.exports = router;
