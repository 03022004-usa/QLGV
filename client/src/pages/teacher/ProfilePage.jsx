import { useState } from 'react';
import { User, Mail, Building, BookOpen, Camera, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import api, { API_URL } from '../../services/api';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { t } = useTranslation();
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    school: user?.school || '',
    department: user?.department || '',
  });
  const [passwordForm, setPasswordForm] = useState({ current_password: '', new_password: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const [changingPw, setChangingPw] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('full_name', form.full_name);
      formData.append('school', form.school);
      formData.append('department', form.department);
      if (avatarFile) formData.append('avatar', avatarFile);

      const { data } = await api.put('/user/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateUser(data.user);
      toast.success(t('toast.profileUpdateSuccess'));
      setAvatarFile(null);
    } catch (err) { toast.error(err.response?.data?.message || t('toast.updateError')); }
    finally { setSaving(false); }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.new_password.length < 6) return toast.error(t('validation.newPasswordMinLength'));
    if (passwordForm.new_password !== passwordForm.confirm) return toast.error(t('validation.passwordMismatch'));

    setChangingPw(true);
    try {
      await api.put('/user/change-password', {
        current_password: passwordForm.current_password,
        new_password: passwordForm.new_password,
      });
      toast.success(t('toast.passwordChangeSuccess'));
      setPasswordForm({ current_password: '', new_password: '', confirm: '' });
    } catch (err) { toast.error(err.response?.data?.message || t('toast.passwordChangeError')); }
    finally { setChangingPw(false); }
  };

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '24px' }}>{t('teacher.personalProfileTitle')}</h1>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          {/* Profile */}
          <Card>
            <h3 style={{ fontSize: '1.0625rem', fontWeight: 600, marginBottom: '20px' }}>{t('teacher.personalInfoTitle')}</h3>

            {/* Avatar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
              <div style={{ position: 'relative' }}>
                <div
                  style={{
                    width: '72px', height: '72px', borderRadius: '50%',
                    background: 'var(--primary-lighter)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    overflow: 'hidden',
                  }}
                >
                  {user?.avatar ? (
                    <img src={`${API_URL.replace('/api', '')}${user.avatar}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)' }}>
                      {user?.full_name?.charAt(0) || 'U'}
                    </span>
                  )}
                </div>
                <label
                  style={{
                    position: 'absolute', bottom: 0, right: 0, width: '28px', height: '28px', borderRadius: '50%',
                    background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', border: '2px solid var(--bg-card)',
                  }}
                >
                  <Camera size={14} color="#fff" />
                  <input type="file" accept="image/*" hidden onChange={(e) => setAvatarFile(e.target.files[0])} />
                </label>
              </div>
              <div>
                <div style={{ fontWeight: 600 }}>{user?.full_name}</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{user?.email}</div>
              </div>
            </div>

            <form onSubmit={handleUpdateProfile}>
              <Input label={t('auth.fullNameLabel')} icon={User} value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
              <Input label={t('teacher.schoolLabel')} icon={Building} placeholder={t('teacher.schoolPlaceholder')} value={form.school} onChange={(e) => setForm({ ...form, school: e.target.value })} />
              <Input label={t('teacher.departmentLabel')} icon={BookOpen} placeholder={t('teacher.departmentPlaceholder')} value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
              <Button type="submit" loading={saving} fullWidth>{t('teacher.updateProfileButton')}</Button>
            </form>
          </Card>

          {/* Change Password */}
          <Card>
            <h3 style={{ fontSize: '1.0625rem', fontWeight: 600, marginBottom: '20px' }}>{t('teacher.changePasswordTitle')}</h3>
            <form onSubmit={handleChangePassword}>
              <Input label={t('teacher.currentPasswordLabel')} type="password" icon={Lock} value={passwordForm.current_password} onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })} />
              <Input label={t('teacher.newPasswordLabel')} type="password" icon={Lock} placeholder={t('auth.passwordMinLength')} value={passwordForm.new_password} onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })} />
              <Input label={t('teacher.confirmNewPasswordLabel')} type="password" icon={Lock} value={passwordForm.confirm} onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })} />
              <Button type="submit" loading={changingPw} fullWidth>{t('teacher.changePasswordButton')}</Button>
            </form>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
