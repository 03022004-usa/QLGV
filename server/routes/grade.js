const router = require('express').Router();
const multer = require('multer');
const gradeController = require('../controllers/gradeController');
const { authenticate, authorize } = require('../middlewares/auth');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.use(authenticate, authorize('teacher', 'admin'));

router.post('/upload', upload.single('file'), gradeController.uploadGrades);
router.get('/analytics', gradeController.getGradeAnalytics);
router.get('/template/:classId', gradeController.downloadTemplate);
router.get('/:id', gradeController.getGradeSheet);
router.post('/:id/questions', gradeController.saveQuestionAnalysis);
router.get('/:id/questions', gradeController.getQuestionAnalysis);
router.delete('/:id', gradeController.deleteGradeSheet);

module.exports = router;
