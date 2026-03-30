const router = require('express').Router();
const rubricController = require('../controllers/rubricController');
const { authenticate, authorize } = require('../middlewares/auth');

router.use(authenticate, authorize('teacher', 'admin'));

router.get('/', rubricController.getRubrics);
router.get('/:id', rubricController.getRubricDetail);
router.post('/', rubricController.createRubric);
router.put('/:id', rubricController.updateRubric);
router.post('/:id/copy', rubricController.copyRubric);
router.get('/:id/assessments', rubricController.getAssessments);
router.post('/:id/assessments', rubricController.saveAssessment);
router.delete('/:id', rubricController.deleteRubric);

module.exports = router;
