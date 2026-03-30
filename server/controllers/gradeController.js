const xlsx = require('xlsx');
const { Class, ClassStudent, GradeSheet, GradeRecord, QuestionAnalysis } = require('../models');
const sequelize = require('../config/database');

// Upload bảng điểm từ Excel
exports.uploadGrades = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Vui lòng chọn file Excel' });
    }

    const { class_id, name, type, max_score = 10 } = req.body;

    const cls = await Class.findOne({
      where: { id: class_id, teacher_id: req.user.id },
      include: [{ model: ClassStudent, as: 'students' }],
    });

    if (!cls) {
      return res.status(404).json({ message: 'Không tìm thấy lớp học' });
    }

    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

    if (!data.length) {
      return res.status(400).json({ message: 'File Excel không có dữ liệu' });
    }

    const sheet = await GradeSheet.create({
      class_id,
      name,
      type: type || 'other',
      max_score: parseFloat(max_score),
      file_name: req.file.originalname,
    });

    const studentMap = new Map();
    cls.students.forEach(s => {
      studentMap.set(s.student_name.toLowerCase().trim(), s.id);
      if (s.student_code) {
        studentMap.set(s.student_code.toLowerCase().trim(), s.id);
      }
    });

    const records = [];
    const unmatchedRows = [];

    for (const row of data) {
      const studentName = (row['Họ và tên'] || row['HoTen'] || row['Name'] || row['student_name'] || '').toString().trim();
      const studentCode = (row['Mã HS'] || row['MSHS'] || row['Code'] || row['student_code'] || '').toString().trim();
      const score = parseFloat(row['Điểm'] || row['Diem'] || row['Score'] || row['score'] || 0);

      const studentId = studentMap.get(studentCode.toLowerCase()) || studentMap.get(studentName.toLowerCase());

      if (studentId) {
        records.push({ sheet_id: sheet.id, student_id: studentId, score: isNaN(score) ? null : score });
      } else {
        unmatchedRows.push({ studentName, studentCode, score });
      }
    }

    if (records.length > 0) {
      await GradeRecord.bulkCreate(records);
    }

    res.status(201).json({
      message: `Đã nhập ${records.length}/${data.length} điểm thành công`,
      sheet,
      matched: records.length,
      unmatched: unmatchedRows,
    });
  } catch (error) {
    console.error('Upload grades error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Lấy bảng điểm
exports.getGradeSheet = async (req, res) => {
  try {
    const sheet = await GradeSheet.findOne({
      where: { id: req.params.id },
      include: [
        {
          model: GradeRecord,
          as: 'records',
          include: [{ model: ClassStudent, as: 'student' }],
        },
        {
          model: Class,
          as: 'class',
          where: { teacher_id: req.user.id },
        },
      ],
    });

    if (!sheet) {
      return res.status(404).json({ message: 'Không tìm thấy bảng điểm' });
    }

    res.json({ sheet });
  } catch (error) {
    console.error('Get grade sheet error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Thống kê điểm (so sánh nhiều lớp/bảng điểm)
exports.getGradeAnalytics = async (req, res) => {
  try {
    const { class_ids, sheet_ids } = req.query;
    const classIdArray = class_ids ? class_ids.split(',').map(Number) : [];
    const sheetIdArray = sheet_ids ? sheet_ids.split(',').map(Number) : [];

    const whereClass = { teacher_id: req.user.id };
    if (classIdArray.length) whereClass.id = classIdArray;

    const classes = await Class.findAll({
      where: whereClass,
      include: [{
        model: GradeSheet,
        as: 'gradeSheets',
        where: sheetIdArray.length ? { id: sheetIdArray } : undefined,
        required: sheetIdArray.length > 0,
        include: [{
          model: GradeRecord,
          as: 'records',
          include: [{ model: ClassStudent, as: 'student' }],
        }],
      }],
    });

    const analytics = classes.map(cls => {
      const sheets = cls.gradeSheets.map(sheet => {
        const scores = sheet.records
          .map(r => r.score)
          .filter(s => s !== null && s !== undefined);

        const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
        const max = scores.length ? Math.max(...scores) : 0;
        const min = scores.length ? Math.min(...scores) : 0;

        const distribution = { excellent: 0, good: 0, average: 0, belowAvg: 0, weak: 0 };
        scores.forEach(s => {
          const pct = (s / sheet.max_score) * 10;
          if (pct >= 8.5) distribution.excellent++;
          else if (pct >= 7) distribution.good++;
          else if (pct >= 5.5) distribution.average++;
          else if (pct >= 4) distribution.belowAvg++;
          else distribution.weak++;
        });

        return {
          id: sheet.id,
          name: sheet.name,
          type: sheet.type,
          max_score: sheet.max_score,
          total_students: scores.length,
          avg: Math.round(avg * 100) / 100,
          max,
          min,
          distribution,
          records: sheet.records,
        };
      });

      return { id: cls.id, name: cls.name, code: cls.code, sheets };
    });

    res.json({ analytics });
  } catch (error) {
    console.error('Get grade analytics error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Tải mẫu Excel cho lớp
exports.downloadTemplate = async (req, res) => {
  try {
    const cls = await Class.findOne({
      where: { id: req.params.classId, teacher_id: req.user.id },
      include: [{ model: ClassStudent, as: 'students' }],
    });

    if (!cls) {
      return res.status(404).json({ message: 'Không tìm thấy lớp học' });
    }

    const rows = cls.students.map((s, i) => ({
      'STT': i + 1,
      'Họ và tên': s.student_name,
      'Mã HS': s.student_code || '',
      'Điểm': '',
    }));

    const wb = xlsx.utils.book_new();
    const ws = xlsx.utils.json_to_sheet(rows);
    ws['!cols'] = [{ wch: 5 }, { wch: 25 }, { wch: 12 }, { wch: 8 }];
    xlsx.utils.book_append_sheet(wb, ws, 'Điểm');

    const buffer = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=Mau_Diem_${cls.code}.xlsx`);
    res.send(buffer);
  } catch (error) {
    console.error('Download template error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Xóa bảng điểm
exports.deleteGradeSheet = async (req, res) => {
  try {
    const sheet = await GradeSheet.findOne({
      where: { id: req.params.id },
      include: [{ model: Class, as: 'class', where: { teacher_id: req.user.id } }],
    });

    if (!sheet) {
      return res.status(404).json({ message: 'Không tìm thấy bảng điểm' });
    }

    await QuestionAnalysis.destroy({ where: { sheet_id: sheet.id } });
    await GradeRecord.destroy({ where: { sheet_id: sheet.id } });
    await sheet.destroy();

    res.json({ message: 'Đã xóa bảng điểm' });
  } catch (error) {
    console.error('Delete grade sheet error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Lưu phân tích câu hỏi
exports.saveQuestionAnalysis = async (req, res) => {
  try {
    const { questions } = req.body; // Array of { question_number, correct_answer, answers }
    const sheet = await GradeSheet.findOne({
      where: { id: req.params.id },
      include: [{ model: Class, as: 'class', where: { teacher_id: req.user.id } }],
    });

    if (!sheet) {
      return res.status(404).json({ message: 'Không tìm thấy bảng điểm' });
    }

    // Xóa phân tích cũ
    await QuestionAnalysis.destroy({ where: { sheet_id: sheet.id } });

    // Tạo mới
    const records = questions.map(q => ({
      sheet_id: sheet.id,
      question_number: q.question_number,
      correct_answer: q.correct_answer,
      answers: q.answers,
      total_responses: Object.values(q.answers || {}).reduce((a, b) => a + b, 0),
    }));

    await QuestionAnalysis.bulkCreate(records);

    res.json({ message: 'Đã lưu phân tích câu hỏi' });
  } catch (error) {
    console.error('Save question analysis error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Lấy phân tích câu hỏi
exports.getQuestionAnalysis = async (req, res) => {
  try {
    const sheet = await GradeSheet.findOne({
      where: { id: req.params.id },
      include: [{ model: Class, as: 'class', where: { teacher_id: req.user.id } }],
    });

    if (!sheet) {
      return res.status(404).json({ message: 'Không tìm thấy bảng điểm' });
    }

    const questions = await QuestionAnalysis.findAll({
      where: { sheet_id: sheet.id },
      order: [['question_number', 'ASC']],
    });

    // Tạo gợi ý tự động
    const analysis = questions.map(q => {
      const answers = typeof q.answers === 'string' ? JSON.parse(q.answers) : (q.answers || {});
      const total = q.total_responses || Object.values(answers).reduce((a, b) => a + b, 0);
      const correctCount = answers[q.correct_answer] || 0;
      const correctRate = total > 0 ? (correctCount / total) * 100 : 0;

      let suggestion = '';
      if (correctRate >= 85) {
        suggestion = 'Câu hỏi quá dễ - Nên tăng độ khó hoặc cải thiện đáp án nhiễu';
      } else if (correctRate >= 60) {
        suggestion = 'Câu hỏi ở mức phù hợp';
      } else if (correctRate >= 40) {
        suggestion = 'Câu hỏi khá khó - Xem xét lại nội dung câu hỏi';
      } else {
        suggestion = 'Câu hỏi quá khó hoặc đáp án nhiễu quá hấp dẫn - Cần chỉnh sửa';
      }

      // Phân tích đáp án nhiễu
      const distractorAnalysis = {};
      Object.entries(answers).forEach(([key, count]) => {
        if (key !== q.correct_answer) {
          const rate = total > 0 ? (count / total) * 100 : 0;
          distractorAnalysis[key] = { count, rate: Math.round(rate * 10) / 10 };
        }
      });

      return {
        ...q.toJSON(),
        correct_count: correctCount,
        correct_rate: Math.round(correctRate * 10) / 10,
        suggestion,
        distractor_analysis: distractorAnalysis,
      };
    });

    // Gợi ý tổng thể dựa trên điểm số
    const records = await GradeRecord.findAll({ where: { sheet_id: sheet.id } });
    const scores = records.map(r => r.score).filter(s => s !== null);
    const avgScore = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
    const maxScore = sheet.max_score || 10;
    const avgPct = (avgScore / maxScore) * 100;

    let overallSuggestion = '';
    if (avgPct >= 80) {
      overallSuggestion = 'Điểm trung bình cao - Bài kiểm tra có thể đang quá dễ. Nên tăng độ khó tổng thể.';
    } else if (avgPct >= 50) {
      overallSuggestion = 'Điểm trung bình ở mức phù hợp. Bài kiểm tra có độ phân hóa tốt.';
    } else {
      overallSuggestion = 'Điểm trung bình thấp - Bài kiểm tra có thể quá khó. Nên xem xét giảm độ khó.';
    }

    res.json({
      analysis,
      overall: {
        avg_score: Math.round(avgScore * 100) / 100,
        max_score: maxScore,
        avg_pct: Math.round(avgPct * 10) / 10,
        suggestion: overallSuggestion,
        total_students: scores.length,
      },
    });
  } catch (error) {
    console.error('Get question analysis error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};
