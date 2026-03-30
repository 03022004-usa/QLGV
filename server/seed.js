require('dotenv').config();
const sequelize = require('./config/database');
const bcrypt = require('bcryptjs');
const {
  User, Class, ClassStudent, GradeSheet, GradeRecord,
  Rubric, RubricCriteria, Notification, SystemConfig,
} = require('./models');

const seed = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connected.');

    await sequelize.sync({ force: true });
    console.log('Tables created (force).');

    // ========== USERS ==========
    const hashedPassword = await bcrypt.hash('admin123', 12);
    const hashedTeacher = await bcrypt.hash('teacher123', 12);

    const admin = await User.create({
      email: 'admin@eduassess.vn',
      password: hashedPassword,
      full_name: 'Quản trị viên',
      role: 'admin',
      status: 'active',
      email_verified: true,
      school: 'Hệ thống EduAssess',
      department: 'Quản trị',
    }, { hooks: false });

    const teacher1 = await User.create({
      email: 'nguyenvana@gmail.com',
      password: hashedTeacher,
      full_name: 'Nguyễn Văn A',
      role: 'teacher',
      status: 'active',
      email_verified: true,
      school: 'THPT Nguyễn Huệ',
      department: 'Tin học',
    }, { hooks: false });

    const teacher2 = await User.create({
      email: 'tranthib@gmail.com',
      password: hashedTeacher,
      full_name: 'Trần Thị B',
      role: 'teacher',
      status: 'active',
      email_verified: true,
      school: 'THPT Lê Lợi',
      department: 'Toán',
    }, { hooks: false });

    const teacher3 = await User.create({
      email: 'leminhc@gmail.com',
      password: hashedTeacher,
      full_name: 'Lê Minh C',
      role: 'teacher',
      status: 'active',
      email_verified: true,
      school: 'THPT Trần Phú',
      department: 'Vật lý',
    }, { hooks: false });

    console.log('Users seeded.');

    // ========== CLASSES ==========
    const class1 = await Class.create({
      teacher_id: teacher1.id,
      name: '12A1 - Tin học',
      code: 'TH12A1',
      school_year: '2025-2026',
      description: 'Lớp Tin học 12A1, chương trình nâng cao',
    });

    const class2 = await Class.create({
      teacher_id: teacher1.id,
      name: '11A2 - Tin học',
      code: 'TH11A2',
      school_year: '2025-2026',
      description: 'Lớp Tin học 11A2, chương trình cơ bản',
    });

    const class3 = await Class.create({
      teacher_id: teacher2.id,
      name: '10B1 - Toán',
      code: 'TOAN10B1',
      school_year: '2025-2026',
      description: 'Lớp Toán 10B1',
    });

    const class4 = await Class.create({
      teacher_id: teacher3.id,
      name: '12C3 - Vật lý',
      code: 'VL12C3',
      school_year: '2025-2026',
      description: 'Lớp Vật lý 12C3',
    });

    console.log('Classes seeded.');

    // ========== STUDENTS ==========
    const studentNames1 = [
      'Phạm Hoàng Anh', 'Vũ Minh Đức', 'Đỗ Thanh Hà', 'Ngô Quốc Huy',
      'Bùi Thị Lan', 'Hoàng Văn Long', 'Lý Thị Mai', 'Đinh Tuấn Nam',
      'Trịnh Hồng Ngọc', 'Dương Văn Phúc', 'Phan Thị Quỳnh', 'Tạ Minh Sơn',
      'Hà Thị Trang', 'Lưu Đức Trung', 'Mai Văn Vinh',
    ];

    const studentNames2 = [
      'Cao Thị An', 'Châu Minh Bảo', 'Đặng Hồng Châu', 'Giang Văn Dũng',
      'Huỳnh Thị Ên', 'Kiều Thanh Giang', 'Lâm Đức Hiếu', 'Mạc Thị Hương',
      'Nguyễn Khánh Linh', 'Ông Văn Minh', 'Phùng Thị Nga', 'Quách Hoàng Phong',
    ];

    const studentNames3 = [
      'Trương Minh Quân', 'Uông Thị Thanh', 'Vương Đức Thịnh', 'Âu Hồng Vân',
      'Bạch Thị Yến', 'Cù Văn An', 'Đoàn Minh Châu', 'Giáp Thị Diệu',
      'Hồ Quang Hải', 'La Thị Kim',
    ];

    const studentNames4 = [
      'Nghiêm Văn Lộc', 'Ôn Thị Mỹ', 'Phí Đức Nhân', 'Sầm Thị Oanh',
      'Tăng Minh Phát', 'Ung Thị Quyên', 'Vĩnh Đức Sáng', 'Xuân Thị Thảo',
      'Bành Văn Uy', 'Cung Thị Vân', 'Đàm Minh Xuân', 'Giang Thị Yến',
      'Hứa Đức Anh',
    ];

    const createStudents = async (classId, names) => {
      return ClassStudent.bulkCreate(
        names.map((name, i) => ({
          class_id: classId,
          student_name: name,
          student_code: `HS${String(classId).padStart(2, '0')}${String(i + 1).padStart(3, '0')}`,
        }))
      );
    };

    const students1 = await createStudents(class1.id, studentNames1);
    const students2 = await createStudents(class2.id, studentNames2);
    const students3 = await createStudents(class3.id, studentNames3);
    const students4 = await createStudents(class4.id, studentNames4);

    console.log('Students seeded.');

    // ========== GRADE SHEETS & RECORDS ==========
    const randomScore = (min, max) => Math.round((Math.random() * (max - min) + min) * 10) / 10;

    // Class 1 - 3 bảng điểm
    const sheet1 = await GradeSheet.create({
      class_id: class1.id, name: 'Kiểm tra 15 phút - Tuần 3', type: '15min', max_score: 10,
    });
    const sheet2 = await GradeSheet.create({
      class_id: class1.id, name: 'Kiểm tra 1 tiết - Chương 1', type: '1period', max_score: 10,
    });
    const sheet3 = await GradeSheet.create({
      class_id: class1.id, name: 'Giữa kỳ 1', type: 'midterm', max_score: 10,
    });

    // Class 2 - 2 bảng điểm
    const sheet4 = await GradeSheet.create({
      class_id: class2.id, name: 'Kiểm tra 15 phút - Tuần 5', type: '15min', max_score: 10,
    });
    const sheet5 = await GradeSheet.create({
      class_id: class2.id, name: 'Kiểm tra 1 tiết - Chương 2', type: '1period', max_score: 10,
    });

    // Class 3 - 1 bảng điểm
    const sheet6 = await GradeSheet.create({
      class_id: class3.id, name: 'Kiểm tra Giữa kỳ', type: 'midterm', max_score: 10,
    });

    // Tạo điểm cho từng bảng
    const createGrades = async (sheetId, students, minScore = 3, maxScore = 10) => {
      return GradeRecord.bulkCreate(
        students.map(s => ({
          sheet_id: sheetId,
          student_id: s.id,
          score: randomScore(minScore, maxScore),
        }))
      );
    };

    await createGrades(sheet1.id, students1, 4, 10);
    await createGrades(sheet2.id, students1, 3, 10);
    await createGrades(sheet3.id, students1, 3.5, 9.5);
    await createGrades(sheet4.id, students2, 5, 10);
    await createGrades(sheet5.id, students2, 4, 10);
    await createGrades(sheet6.id, students3, 3, 10);

    console.log('Grade sheets & records seeded.');

    // ========== RUBRICS ==========
    const rubric1 = await Rubric.create({
      teacher_id: teacher1.id,
      class_id: class1.id,
      name: 'Rubric đánh giá dự án Website',
      description: 'Rubric đánh giá sản phẩm dự án cuối kỳ - Thiết kế website',
    });

    await RubricCriteria.bulkCreate([
      {
        rubric_id: rubric1.id,
        name: 'Nội dung',
        description: 'Đánh giá tính đầy đủ, chính xác của nội dung',
        max_score: 30,
        sort_order: 0,
        levels: [
          { level: 'Xuất sắc', description: 'Nội dung đầy đủ, chính xác, sáng tạo', score: 30 },
          { level: 'Tốt', description: 'Nội dung đầy đủ, chính xác', score: 24 },
          { level: 'Đạt', description: 'Nội dung cơ bản đầy đủ', score: 18 },
          { level: 'Chưa đạt', description: 'Nội dung thiếu hoặc sai', score: 8 },
        ],
      },
      {
        rubric_id: rubric1.id,
        name: 'Giao diện',
        description: 'Đánh giá thiết kế, bố cục, thẩm mỹ',
        max_score: 25,
        sort_order: 1,
        levels: [
          { level: 'Xuất sắc', description: 'Giao diện đẹp, chuyên nghiệp, responsive', score: 25 },
          { level: 'Tốt', description: 'Giao diện đẹp, bố cục hợp lý', score: 20 },
          { level: 'Đạt', description: 'Giao diện chấp nhận được', score: 15 },
          { level: 'Chưa đạt', description: 'Giao diện xấu, khó sử dụng', score: 5 },
        ],
      },
      {
        rubric_id: rubric1.id,
        name: 'Kỹ thuật',
        description: 'Đánh giá code, cấu trúc, tối ưu',
        max_score: 25,
        sort_order: 2,
        levels: [
          { level: 'Xuất sắc', description: 'Code sạch, tối ưu, có sử dụng framework', score: 25 },
          { level: 'Tốt', description: 'Code tốt, cấu trúc rõ ràng', score: 20 },
          { level: 'Đạt', description: 'Code chạy được, cấu trúc cơ bản', score: 15 },
          { level: 'Chưa đạt', description: 'Code lỗi nhiều, không có cấu trúc', score: 5 },
        ],
      },
      {
        rubric_id: rubric1.id,
        name: 'Thuyết trình',
        description: 'Đánh giá kỹ năng trình bày, bảo vệ sản phẩm',
        max_score: 20,
        sort_order: 3,
        levels: [
          { level: 'Xuất sắc', description: 'Trình bày lưu loát, trả lời tốt câu hỏi', score: 20 },
          { level: 'Tốt', description: 'Trình bày rõ ràng', score: 16 },
          { level: 'Đạt', description: 'Trình bày được nhưng chưa tự tin', score: 12 },
          { level: 'Chưa đạt', description: 'Không trình bày được', score: 4 },
        ],
      },
    ]);

    const rubric2 = await Rubric.create({
      teacher_id: teacher1.id,
      class_id: null,
      name: 'Rubric đánh giá bài thuyết trình',
      description: 'Dùng chung cho nhiều lớp - Đánh giá kỹ năng thuyết trình',
    });

    await RubricCriteria.bulkCreate([
      {
        rubric_id: rubric2.id,
        name: 'Nội dung trình bày',
        description: 'Tính logic, đầy đủ của nội dung',
        max_score: 40,
        sort_order: 0,
        levels: [
          { level: 'Xuất sắc', description: 'Logic chặt chẽ, đầy đủ, có dẫn chứng', score: 40 },
          { level: 'Tốt', description: 'Nội dung tốt, có cấu trúc', score: 30 },
          { level: 'Đạt', description: 'Nội dung cơ bản', score: 20 },
          { level: 'Chưa đạt', description: 'Nội dung sơ sài', score: 10 },
        ],
      },
      {
        rubric_id: rubric2.id,
        name: 'Kỹ năng trình bày',
        description: 'Giọng nói, ngôn ngữ cơ thể, giao tiếp mắt',
        max_score: 30,
        sort_order: 1,
        levels: [
          { level: 'Xuất sắc', description: 'Tự tin, thu hút, tương tác tốt', score: 30 },
          { level: 'Tốt', description: 'Rõ ràng, tự tin', score: 22 },
          { level: 'Đạt', description: 'Trình bày được nhưng còn lúng túng', score: 15 },
          { level: 'Chưa đạt', description: 'Đọc nguyên văn, không giao tiếp', score: 5 },
        ],
      },
      {
        rubric_id: rubric2.id,
        name: 'Slide trình chiếu',
        description: 'Thiết kế, hình ảnh, bố cục slide',
        max_score: 30,
        sort_order: 2,
        levels: [
          { level: 'Xuất sắc', description: 'Slide đẹp, chuyên nghiệp, hỗ trợ tốt', score: 30 },
          { level: 'Tốt', description: 'Slide rõ ràng, dễ theo dõi', score: 22 },
          { level: 'Đạt', description: 'Slide cơ bản', score: 15 },
          { level: 'Chưa đạt', description: 'Slide quá nhiều chữ hoặc quá đơn giản', score: 5 },
        ],
      },
    ]);

    console.log('Rubrics seeded.');

    // ========== NOTIFICATIONS ==========
    await Notification.bulkCreate([
      {
        title: 'Chào mừng đến với EduAssess',
        content: 'Hệ thống quản lý giáo dục EduAssess đã sẵn sàng phục vụ. Chúc quý thầy cô sử dụng hiệu quả!',
        target_role: 'all',
        created_by: admin.id,
      },
      {
        title: 'Cập nhật tính năng mới: Phân tích điểm',
        content: 'Tính năng phân tích điểm số với biểu đồ trực quan đã được cập nhật. Giáo viên có thể so sánh nhiều lớp và bài kiểm tra cùng lúc.',
        target_role: 'teacher',
        created_by: admin.id,
      },
      {
        title: 'Bảo trì hệ thống 20/03/2026',
        content: 'Hệ thống sẽ bảo trì từ 22:00 - 23:00 ngày 20/03/2026. Vui lòng lưu công việc trước thời gian này.',
        target_role: 'all',
        created_by: admin.id,
      },
    ]);

    console.log('Notifications seeded.');

    // ========== SYSTEM CONFIGS ==========
    await SystemConfig.bulkCreate([
      { key: 'smtp_host', value: 'smtp.gmail.com', description: 'SMTP Host' },
      { key: 'smtp_port', value: '587', description: 'SMTP Port' },
      { key: 'smtp_user', value: '', description: 'SMTP User' },
      { key: 'session_timeout', value: '60', description: 'Thời hạn phiên (phút)' },
      { key: 'max_upload_size', value: '10', description: 'Giới hạn upload (MB)' },
      { key: 'log_retention_days', value: '90', description: 'Lưu log (ngày)' },
    ]);

    console.log('System configs seeded.');

    console.log('\n========================================');
    console.log('SEED HOÀN TẤT!');
    console.log('========================================');
    console.log('\nTài khoản đăng nhập:');
    console.log('----------------------------------------');
    console.log('ADMIN:');
    console.log('  Email:    admin@eduassess.vn');
    console.log('  Mật khẩu: admin123');
    console.log('----------------------------------------');
    console.log('GIÁO VIÊN 1:');
    console.log('  Email:    nguyenvana@gmail.com');
    console.log('  Mật khẩu: teacher123');
    console.log('----------------------------------------');
    console.log('GIÁO VIÊN 2:');
    console.log('  Email:    tranthib@gmail.com');
    console.log('  Mật khẩu: teacher123');
    console.log('----------------------------------------');
    console.log('GIÁO VIÊN 3:');
    console.log('  Email:    leminhc@gmail.com');
    console.log('  Mật khẩu: teacher123');
    console.log('========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
