const { Checklist, ChecklistItem, ChecklistAssessment, Class, ClassStudent } = require('../models');
const { sanitizeHtml } = require('../utils/helpers');

// Lấy danh sách checklist
exports.getChecklists = async (req, res) => {
  try {
    const { class_id } = req.query;
    const where = { teacher_id: req.user.id };
    if (class_id) where.class_id = class_id;

    const checklists = await Checklist.findAll({
      where,
      include: [
        { model: ChecklistItem, as: 'items' },
        { model: Class, as: 'class', attributes: ['id', 'name', 'code'] },
      ],
      order: [
        ['created_at', 'DESC'],
        [{ model: ChecklistItem, as: 'items' }, 'sort_order', 'ASC'],
      ],
    });

    res.json({ checklists });
  } catch (error) {
    console.error('Get checklists error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Tạo checklist
exports.createChecklist = async (req, res) => {
  try {
    const { name, description, class_id, items } = req.body;

    if (class_id) {
      const cls = await Class.findOne({ where: { id: class_id, teacher_id: req.user.id } });
      if (!cls) return res.status(404).json({ message: 'Không tìm thấy lớp học' });
    }

    const checklist = await Checklist.create({
      teacher_id: req.user.id,
      class_id: class_id || null,
      name: sanitizeHtml(name),
      description: sanitizeHtml(description),
    });

    if (items && items.length > 0) {
      const itemRecords = items.map((item, index) => ({
        checklist_id: checklist.id,
        name: sanitizeHtml(item.name),
        description: sanitizeHtml(item.description) || null,
        sort_order: index,
      }));
      await ChecklistItem.bulkCreate(itemRecords);
    }

    const result = await Checklist.findByPk(checklist.id, {
      include: [{ model: ChecklistItem, as: 'items' }],
    });

    res.status(201).json({ message: 'Tạo checklist thành công', checklist: result });
  } catch (error) {
    console.error('Create checklist error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Cập nhật checklist
exports.updateChecklist = async (req, res) => {
  try {
    const checklist = await Checklist.findOne({
      where: { id: req.params.id, teacher_id: req.user.id },
    });

    if (!checklist) {
      return res.status(404).json({ message: 'Không tìm thấy checklist' });
    }

    const { name, description, class_id, items } = req.body;
    if (name) checklist.name = sanitizeHtml(name);
    if (description !== undefined) checklist.description = sanitizeHtml(description);
    if (class_id !== undefined) checklist.class_id = class_id;
    await checklist.save();

    if (items) {
      await ChecklistItem.destroy({ where: { checklist_id: checklist.id } });
      const itemRecords = items.map((item, index) => ({
        checklist_id: checklist.id,
        name: sanitizeHtml(item.name),
        description: sanitizeHtml(item.description) || null,
        sort_order: index,
      }));
      await ChecklistItem.bulkCreate(itemRecords);
    }

    const result = await Checklist.findByPk(checklist.id, {
      include: [{ model: ChecklistItem, as: 'items' }],
    });

    res.json({ message: 'Cập nhật checklist thành công', checklist: result });
  } catch (error) {
    console.error('Update checklist error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Xóa checklist
exports.deleteChecklist = async (req, res) => {
  try {
    const checklist = await Checklist.findOne({
      where: { id: req.params.id, teacher_id: req.user.id },
    });

    if (!checklist) {
      return res.status(404).json({ message: 'Không tìm thấy checklist' });
    }

    await ChecklistAssessment.destroy({ where: { checklist_id: checklist.id } });
    await ChecklistItem.destroy({ where: { checklist_id: checklist.id } });
    await checklist.destroy();

    res.json({ message: 'Đã xóa checklist' });
  } catch (error) {
    console.error('Delete checklist error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Lấy đánh giá checklist
exports.getAssessments = async (req, res) => {
  try {
    const checklist = await Checklist.findOne({
      where: { id: req.params.id, teacher_id: req.user.id },
      include: [{ model: ChecklistItem, as: 'items' }],
    });

    if (!checklist) {
      return res.status(404).json({ message: 'Không tìm thấy checklist' });
    }

    const assessments = await ChecklistAssessment.findAll({
      where: { checklist_id: checklist.id },
      include: [{ model: ClassStudent, as: 'student' }],
      order: [['created_at', 'DESC']],
    });

    res.json({ checklist, assessments });
  } catch (error) {
    console.error('Get checklist assessments error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Lưu đánh giá checklist
exports.saveAssessment = async (req, res) => {
  try {
    const { student_id, checks, teacher_note } = req.body;

    const checklist = await Checklist.findOne({
      where: { id: req.params.id, teacher_id: req.user.id },
    });

    if (!checklist) {
      return res.status(404).json({ message: 'Không tìm thấy checklist' });
    }

    const [assessment, created] = await ChecklistAssessment.findOrCreate({
      where: { checklist_id: checklist.id, student_id },
      defaults: { checks, teacher_note },
    });

    if (!created) {
      assessment.checks = checks;
      assessment.teacher_note = teacher_note;
      await assessment.save();
    }

    res.json({ message: 'Đã lưu đánh giá', assessment });
  } catch (error) {
    console.error('Save checklist assessment error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};
