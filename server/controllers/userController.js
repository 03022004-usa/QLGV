const { User } = require('../models');
const { sanitizeHtml } = require('../utils/helpers');

// Cập nhật hồ sơ
exports.updateProfile = async (req, res) => {
  try {
    const { full_name, school, department } = req.body;
    const user = req.user;

    if (full_name) user.full_name = sanitizeHtml(full_name);
    if (school !== undefined) user.school = sanitizeHtml(school);
    if (department !== undefined) user.department = sanitizeHtml(department);

    if (req.file) {
      user.avatar = `/uploads/avatars/${req.file.filename}`;
    }

    await user.save();
    res.json({ message: 'Cập nhật hồ sơ thành công', user });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Đổi mật khẩu
exports.changePassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    const user = await User.findByPk(req.user.id);

    const isValid = await user.comparePassword(current_password);
    if (!isValid) {
      return res.status(400).json({ message: 'Mật khẩu hiện tại không đúng' });
    }

    user.password = new_password;
    await user.save();

    res.json({ message: 'Đổi mật khẩu thành công' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};
