const router = require('express').Router();
const checklistController = require('../controllers/checklistController');
const { authenticate, authorize } = require('../middlewares/auth');

router.use(authenticate, authorize('teacher', 'admin'));

router.get('/', checklistController.getChecklists);
router.post('/', checklistController.createChecklist);
router.put('/:id', checklistController.updateChecklist);
router.get('/:id/assessments', checklistController.getAssessments);
router.post('/:id/assessments', checklistController.saveAssessment);
router.delete('/:id', checklistController.deleteChecklist);

module.exports = router;
