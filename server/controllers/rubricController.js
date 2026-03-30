const { Rubric, RubricCriteria, RubricAssessment, Class, ClassStudent } = require('../models');
const { sanitizeHtml } = require('../utils/helpers');

// Lấy danh sách rubric
exports.getRubrics = async (req, res) => {
  try {
    const { class_id } = req.query;
    const where = { teacher_id: req.user.id };
    if (class_id) where.class_id = class_id;

    const rubrics = await Rubric.findAll({
      where,
      include: [
        { model: RubricCriteria, as: 'criteria' },
        { model: Class, as: 'class', attributes: ['id', 'name', 'code'] },
      ],
      order: [
        ['created_at', 'DESC'],
        [{ model: RubricCriteria, as: 'criteria' }, 'sort_order', 'ASC'],
      ],
    });

    res.json({ rubrics });
  } catch (error) {
    console.error('Get rubrics error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Lấy chi tiết rubric
exports.getRubricDetail = async (req, res) => {
  try {
    const rubric = await Rubric.findOne({
      where: { id: req.params.id, teacher_id: req.user.id },
      include: [
        { model: RubricCriteria, as: 'criteria' },
        { model: Class, as: 'class', attributes: ['id', 'name', 'code'] },
      ],
      order: [
        [{ model: RubricCriteria, as: 'criteria' }, 'sort_order', 'ASC'],
      ],
    });

    if (!rubric) {
      return res.status(404).json({ message: 'Không tìm thấy rubric' });
    }

    res.json({ rubric });
  } catch (error) {
    console.error('Get rubric detail error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Tạo rubric
exports.createRubric = async (req, res) => {
  try {
    const { name, description, class_id, criteria } = req.body;

    if (class_id) {
      const cls = await Class.findOne({ where: { id: class_id, teacher_id: req.user.id } });
      if (!cls) return res.status(404).json({ message: 'Không tìm thấy lớp học' });
    }

    const rubric = await Rubric.create({
      teacher_id: req.user.id,
      class_id: class_id || null,
      name: sanitizeHtml(name),
      description: sanitizeHtml(description),
    });

    if (criteria && criteria.length > 0) {
      const criteriaRecords = criteria.map((c, index) => ({
        rubric_id: rubric.id,
        name: sanitizeHtml(c.name),
        description: sanitizeHtml(c.description) || null,
        max_score: c.max_score,
        levels: c.levels || null,
        sort_order: index,
      }));
      await RubricCriteria.bulkCreate(criteriaRecords);
    }

    const result = await Rubric.findByPk(rubric.id, {
      include: [{ model: RubricCriteria, as: 'criteria' }],
    });

    res.status(201).json({ message: 'Tạo rubric thành công', rubric: result });
  } catch (error) {
    console.error('Create rubric error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Cập nhật rubric
exports.updateRubric = async (req, res) => {
  try {
    const rubric = await Rubric.findOne({
      where: { id: req.params.id, teacher_id: req.user.id },
    });

    if (!rubric) {
      return res.status(404).json({ message: 'Không tìm thấy rubric' });
    }

    const { name, description, class_id, criteria } = req.body;
    if (name) rubric.name = sanitizeHtml(name);
    if (description !== undefined) rubric.description = sanitizeHtml(description);
    if (class_id !== undefined) rubric.class_id = class_id;
    await rubric.save();

    if (criteria) {
      await RubricCriteria.destroy({ where: { rubric_id: rubric.id } });
      const criteriaRecords = criteria.map((c, index) => ({
        rubric_id: rubric.id,
        name: c.name,
        description: c.description || null,
        max_score: c.max_score,
        levels: c.levels || null,
        sort_order: index,
      }));
      await RubricCriteria.bulkCreate(criteriaRecords);
    }

    const result = await Rubric.findByPk(rubric.id, {
      include: [{ model: RubricCriteria, as: 'criteria' }],
    });

    res.json({ message: 'Cập nhật rubric thành công', rubric: result });
  } catch (error) {
    console.error('Update rubric error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Xóa rubric
exports.deleteRubric = async (req, res) => {
  try {
    const rubric = await Rubric.findOne({
      where: { id: req.params.id, teacher_id: req.user.id },
    });

    if (!rubric) {
      return res.status(404).json({ message: 'Không tìm thấy rubric' });
    }

    await RubricAssessment.destroy({ where: { rubric_id: rubric.id } });
    await RubricCriteria.destroy({ where: { rubric_id: rubric.id } });
    await rubric.destroy();

    res.json({ message: 'Đã xóa rubric' });
  } catch (error) {
    console.error('Delete rubric error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Copy rubric sang lớp khác
exports.copyRubric = async (req, res) => {
  try {
    const { target_class_id } = req.body;
    const original = await Rubric.findOne({
      where: { id: req.params.id, teacher_id: req.user.id },
      include: [{ model: RubricCriteria, as: 'criteria' }],
    });

    if (!original) {
      return res.status(404).json({ message: 'Không tìm thấy rubric' });
    }

    if (target_class_id) {
      const cls = await Class.findOne({ where: { id: target_class_id, teacher_id: req.user.id } });
      if (!cls) return res.status(404).json({ message: 'Không tìm thấy lớp học' });
    }

    const newRubric = await Rubric.create({
      teacher_id: req.user.id,
      class_id: target_class_id || null,
      name: original.name + ' (Copy)',
      description: original.description,
    });

    if (original.criteria?.length > 0) {
      const criteriaRecords = original.criteria.map((c, index) => ({
        rubric_id: newRubric.id,
        name: c.name,
        description: c.description,
        max_score: c.max_score,
        levels: c.levels,
        sort_order: index,
      }));
      await RubricCriteria.bulkCreate(criteriaRecords);
    }

    const result = await Rubric.findByPk(newRubric.id, {
      include: [{ model: RubricCriteria, as: 'criteria' }],
    });

    res.status(201).json({ message: 'Đã sao chép rubric', rubric: result });
  } catch (error) {
    console.error('Copy rubric error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Lấy danh sách đánh giá của rubric
exports.getAssessments = async (req, res) => {
  try {
    const rubric = await Rubric.findOne({
      where: { id: req.params.id, teacher_id: req.user.id },
      include: [{ model: RubricCriteria, as: 'criteria' }],
    });

    if (!rubric) {
      return res.status(404).json({ message: 'Không tìm thấy rubric' });
    }

    const assessments = await RubricAssessment.findAll({
      where: { rubric_id: rubric.id },
      include: [{ model: ClassStudent, as: 'student' }],
      order: [['created_at', 'DESC']],
    });

    res.json({ rubric, assessments });
  } catch (error) {
    console.error('Get assessments error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Lưu/cập nhật đánh giá cho học sinh
exports.saveAssessment = async (req, res) => {
  try {
    const { student_id, scores, teacher_note } = req.body;

    const rubric = await Rubric.findOne({
      where: { id: req.params.id, teacher_id: req.user.id },
      include: [{ model: RubricCriteria, as: 'criteria' }],
    });

    if (!rubric) {
      return res.status(404).json({ message: 'Không tìm thấy rubric' });
    }

    // Tính tổng điểm
    let totalScore = 0;
    if (scores) {
      Object.values(scores).forEach(s => {
        totalScore += (s.score || 0);
      });
    }

    // Tạo đề xuất tự động
    let autoSuggestions = '';
    if (scores && rubric.criteria) {
      const suggestions = [];
      rubric.criteria.forEach(c => {
        const criteriaScore = scores[c.id];
        if (!criteriaScore) return;

        const levels = typeof c.levels === 'string' ? JSON.parse(c.levels) : c.levels;
        if (!levels || levels.length === 0) return;

        // Tìm mức hiện tại và mức cao hơn
        const sortedLevels = [...levels].sort((a, b) => b.score - a.score);
        const currentLevelIdx = sortedLevels.findIndex(l => l.score <= criteriaScore.score);

        if (currentLevelIdx > 0) {
          // Có mức cao hơn → gợi ý
          const higherLevel = sortedLevels[currentLevelIdx - 1];
          suggestions.push(`${c.name}: Để đạt mức "${higherLevel.level}", cần ${higherLevel.description || 'cải thiện thêm'}`);
        }
      });
      autoSuggestions = suggestions.join('\n');
    }

    // Upsert assessment
    const [assessment, created] = await RubricAssessment.findOrCreate({
      where: { rubric_id: rubric.id, student_id },
      defaults: { scores, total_score: totalScore, auto_suggestions: autoSuggestions, teacher_note },
    });

    if (!created) {
      assessment.scores = scores;
      assessment.total_score = totalScore;
      assessment.auto_suggestions = autoSuggestions;
      assessment.teacher_note = teacher_note;
      await assessment.save();
    }

    res.json({ message: 'Đã lưu đánh giá', assessment });
  } catch (error) {
    console.error('Save assessment error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};
