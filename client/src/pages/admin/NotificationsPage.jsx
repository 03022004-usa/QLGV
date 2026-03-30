import { useState, useEffect } from 'react';
import { Bell, Plus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function NotificationsPage() {
  const { t, i18n } = useTranslation();
  const [notifications, setNotifications] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', target_role: 'all' });
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadNotifications(); }, []);

  const loadNotifications = async () => {
    try {
      const { data } = await api.get('/admin/notifications');
      setNotifications(data.notifications || []);
    } catch {}
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title || !form.content) return toast.error(t('validation.fillAllFields'));
    setSaving(true);
    try {
      await api.post('/admin/notifications', form);
      toast.success(t('toast.notificationSent'));
      setShowCreate(false);
      setForm({ title: '', content: '', target_role: 'all' });
      loadNotifications();
    } catch { toast.error(t('toast.notificationSendError')); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm(t('admin.confirmDeleteNotification'))) return;
    try {
      await api.delete(`/admin/notifications/${id}`);
      toast.success(t('toast.notificationDeleted'));
      loadNotifications();
    } catch {}
  };

  const roleLabel = { all: t('common.all'), admin: 'Admin', teacher: t('admin.teacherRole') };

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{t('admin.systemNotificationsTitle')}</h1>
          <Button onClick={() => setShowCreate(true)}><Plus size={18} /> {t('admin.sendNotificationButton')}</Button>
        </div>

        {notifications.length === 0 ? (
          <Card style={{ textAlign: 'center', padding: '48px' }}>
            <Bell size={40} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
            <p style={{ color: 'var(--text-secondary)' }}>{t('admin.noNotifications')}</p>
          </Card>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {notifications.map(n => (
              <Card key={n.id} padding="16px 20px">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <span style={{ fontWeight: 600 }}>{n.title}</span>
                      <span style={{ padding: '2px 8px', borderRadius: '100px', fontSize: '0.7rem', fontWeight: 500, background: 'var(--blue-50)', color: 'var(--primary)' }}>
                        {roleLabel[n.target_role] || t('common.all')}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>{n.content}</p>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {n.creator?.full_name} - {new Date(n.createdAt).toLocaleString(i18n.language === 'vi' ? 'vi-VN' : 'en-US')}
                    </span>
                  </div>
                  <button onClick={() => handleDelete(n.id)} style={{ padding: '6px', borderRadius: 'var(--radius-sm)', background: '#fef2f2', color: 'var(--red-500)' }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title={t('admin.sendNotificationModalTitle')}>
        <form onSubmit={handleCreate}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '6px' }}>{t('admin.titleLabel')}</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder={t('admin.titlePlaceholder')}
              style={{ width: '100%', padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: '0.9375rem', outline: 'none' }} />
          </div>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '6px' }}>{t('admin.targetLabel')}</label>
            <select value={form.target_role} onChange={(e) => setForm({ ...form, target_role: e.target.value })}
              style={{ width: '100%', padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: '0.9375rem', outline: 'none', background: 'var(--bg-card)' }}>
              <option value="all">{t('common.all')}</option>
              <option value="teacher">{t('admin.teacherRole')}</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '6px' }}>{t('admin.contentLabel')}</label>
            <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={4} placeholder={t('admin.contentPlaceholder')}
              style={{ width: '100%', padding: '12px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', resize: 'vertical', fontFamily: 'var(--font-body)', outline: 'none' }} />
          </div>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <Button variant="secondary" type="button" onClick={() => setShowCreate(false)}>{t('common.cancel')}</Button>
            <Button type="submit" loading={saving}>{t('admin.sendButton')}</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
