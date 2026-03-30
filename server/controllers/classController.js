const { Class, ClassStudent, GradeSheet, GradeRecord } = require('../models');
const { generateClassCode, sanitizeHtml } = require('../utils/helpers');
const { Op } = require('sequelize');

// Lấy danh sách lớp của giáo viên
exports.getClasses = async (req, res) => {
  try {
    const { status = 'active', search } = req.query;
    const where = { teacher_id: req.user.id };

    if (status === 'all') {
      where.status = { [Op.ne]: 'deleted' };
    } else {
      where.status = status;
    }
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { code: { [Op.like]: `%${search}%` } },
      ];
    }

    const classes = await Class.findAll({
      where,
      include: [{ model: ClassStudent, as: 'students', attributes: ['id'] }],
      order: [['created_at', 'DESC']],
    });

    const result = classes.map(c => ({
      ...c.toJSON(),
      student_count: c.students?.length || 0,
    }));

    res.json({ classes: result });
  } catch (error) {
    console.error('Get classes error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Lấy chi tiết lớp
exports.getClassDetail = async (req, res) => {
  try {
    const cls = await Class.findOne({
      where: { id: req.params.id, teacher_id: req.user.id },
      include: [
        { model: ClassStudent, as: 'students' },
        { model: GradeSheet, as: 'gradeSheets' },
      ],
      order: [
        [{ model: ClassStudent, as: 'students' }, 'student_name', 'ASC'],
        [{ model: GradeSheet, as: 'gradeSheets' }, 'created_at', 'DESC'],
      ],
    });

    if (!cls) {
      return res.status(404).json({ message: 'Không tìm thấy lớp học' });
    }

    res.json({ class: cls });
  } catch (error) {
    console.error('Get class detail error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Tạo lớp mới
exports.createClass = async (req, res) => {
  try {
    const { name, code, school_year, description, students } = req.body;

    if (!name || !school_year) {
      return res.status(400).json({ message: 'Vui lòng nhập tên lớp và năm học' });
    }

    if (name.length > 255) {
      return res.status(400).json({ message: 'Tên lớp không được vượt quá 255 ký tự' });
    }

    const classCode = code || generateClassCode();

    const existingCode = await Class.findOne({ where: { code: classCode } });
    if (existingCode) {
      return res.status(400).json({ message: 'Mã lớp đã tồn tại' });
    }

    const newClass = await Class.create({
      teacher_id: req.user.id,
      name: sanitizeHtml(name),
      code: classCode,
      school_year,
      description: sanitizeHtml(description),
    });

    if (students && students.length > 0) {
      const studentRecords = students.map(s => ({
        class_id: newClass.id,
        student_name: sanitizeHtml(s.student_name),
        student_code: s.student_code || null,
      }));
      await ClassStudent.bulkCreate(studentRecords);
    }

    const result = await Class.findByPk(newClass.id, {
      include: [{ model: ClassStudent, as: 'students' }],
    });

    res.status(201).json({ message: 'Tạo lớp thành công', class: result });
  } catch (error) {
    console.error('Create class error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Cập nhật lớp
exports.updateClass = async (req, res) => {
  try {
    const cls = await Class.findOne({
      where: { id: req.params.id, teacher_id: req.user.id },
    });

    if (!cls) {
      return res.status(404).json({ message: 'Không tìm thấy lớp học' });
    }

    const { name, school_year, description } = req.body;
    if (name) cls.name = sanitizeHtml(name);
    if (school_year !== undefined) cls.school_year = school_year;
    if (description !== undefined) cls.description = sanitizeHtml(description);

    await cls.save();
    res.json({ message: 'Cập nhật lớp thành công', class: cls });
  } catch (error) {
    console.error('Update class error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Xóa mềm / lưu trữ lớp
exports.archiveClass = async (req, res) => {
  try {
    const cls = await Class.findOne({
      where: { id: req.params.id, teacher_id: req.user.id },
    });

    if (!cls) {
      return res.status(404).json({ message: 'Không tìm thấy lớp học' });
    }

    const { action } = req.body; // 'archive', 'delete', or 'restore'
    if (action === 'delete') {
      cls.status = 'deleted';
    } else if (action === 'restore') {
      cls.status = 'active';
    } else {
      cls.status = 'archived';
    }
    await cls.save();

    const messages = { delete: 'Đã xóa lớp', archive: 'Đã lưu trữ lớp', restore: 'Đã khôi phục lớp' };
    res.json({ message: messages[action] || 'Thao tác thành công' });
  } catch (error) {
    console.error('Archive class error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Quản lý học sinh trong lớp
exports.addStudents = async (req, res) => {
  try {
    const cls = await Class.findOne({
      where: { id: req.params.id, teacher_id: req.user.id },
    });
    if (!cls) {
      return res.status(404).json({ message: 'Không tìm thấy lớp học' });
    }

    const { students } = req.body;
    const records = students.map(s => ({
      class_id: cls.id,
      student_name: sanitizeHtml(s.student_name),
      student_code: s.student_code || null,
    }));

    await ClassStudent.bulkCreate(records);
    res.status(201).json({ message: 'Thêm học sinh thành công' });
  } catch (error) {
    console.error('Add students error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

exports.removeStudent = async (req, res) => {
  try {
    const student = await ClassStudent.findOne({
      where: { id: req.params.studentId },
      include: [{ model: Class, as: 'class', where: { teacher_id: req.user.id } }],
    });

    if (!student) {
      return res.status(404).json({ message: 'Không tìm thấy học sinh' });
    }

    await student.destroy();
    res.json({ message: 'Đã xóa học sinh khỏi lớp' });
  } catch (error) {
    console.error('Remove student error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};
