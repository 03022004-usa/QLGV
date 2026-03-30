import { useState, useEffect } from 'react';
import { Search, UserCheck, UserX, Shield, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function UsersPage() {
  const { t, i18n } = useTranslation();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => { loadUsers(); }, [pagination.page, search, roleFilter, statusFilter]);

  const loadUsers = async () => {
    try {
      const { data } = await api.get('/admin/users', {
        params: { page: pagination.page, search, role: roleFilter, status: statusFilter },
      });
      setUsers(data.users || []);
      setPagination(p => ({ ...p, ...data.pagination }));
    } catch {}
  };

  const toggleStatus = async (userId) => {
    try {
      const { data } = await api.put(`/admin/users/${userId}/toggle-status`);
      toast.success(data.message);
      loadUsers();
    } catch (err) { toast.error(err.response?.data?.message || t('toast.operationError')); }
  };

  const changeRole = async (userId, role) => {
    try {
      await api.put(`/admin/users/${userId}/role`, { role });
      toast.success(t('toast.roleUpdated'));
      loadUsers();
    } catch (err) { toast.error(err.response?.data?.message || t('toast.operationError')); }
  };

  const statusBadge = (status) => {
    const map = {
      active: { bg: '#ecfdf5', color: 'var(--emerald-600)', text: t('admin.activeStatus') },
      inactive: { bg: '#fef2f2', color: 'var(--red-500)', text: t('admin.inactiveStatus') },
      pending: { bg: '#fffbeb', color: 'var(--amber-500)', text: t('admin.pendingStatus') },
    };
    const s = map[status] || map.pending;
    return <span style={{ padding: '2px 10px', borderRadius: '100px', fontSize: '0.75rem', fontWeight: 500, background: s.bg, color: s.color }}>{s.text}</span>;
  };

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '24px' }}>{t('admin.userManagementTitle')}</h1>

        {/* Filters */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '240px', maxWidth: '360px', position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input placeholder={t('admin.searchByNameEmail')} value={search} onChange={(e) => { setSearch(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
              style={{ width: '100%', padding: '10px 14px 10px 40px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: '0.9375rem', outline: 'none', background: 'var(--bg-card)' }} />
          </div>
          <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
            style={{ padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', outline: 'none', background: 'var(--bg-card)' }}>
            <option value="">{t('admin.allRoles')}</option>
            <option value="teacher">{t('admin.teacherRole')}</option>
            <option value="admin">Admin</option>
          </select>
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
            style={{ padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', outline: 'none', background: 'var(--bg-card)' }}>
            <option value="">{t('admin.allStatuses')}</option>
            <option value="active">{t('admin.activeStatus')}</option>
            <option value="inactive">{t('admin.inactiveStatus')}</option>
          </select>
        </div>

        {/* Table */}
        <Card padding="0">
          <div style={{ overflow: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ background: 'var(--slate-50)', borderBottom: '1px solid var(--border-light)' }}>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>{t('admin.userColumn')}</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>{t('admin.emailColumn')}</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>{t('admin.roleColumn')}</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>{t('admin.statusColumn')}</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>{t('admin.lastLoginColumn')}</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 600 }}>{t('admin.actionsColumn')}</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--primary-lighter)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '0.8125rem', color: 'var(--primary)' }}>
                          {u.full_name?.charAt(0)}
                        </div>
                        <span style={{ fontWeight: 500 }}>{u.full_name}</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>{u.email}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <select
                        value={u.role}
                        onChange={(e) => changeRole(u.id, e.target.value)}
                        style={{ padding: '4px 8px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.8125rem', outline: 'none', background: 'var(--bg-card)' }}
                      >
                        <option value="teacher">{t('admin.teacherRole')}</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td style={{ padding: '12px 16px' }}>{statusBadge(u.status)}</td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                      {u.last_login ? new Date(u.last_login).toLocaleString(i18n.language === 'vi' ? 'vi-VN' : 'en-US') : '---'}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                        <button
                          onClick={() => toggleStatus(u.id)}
                          title={u.status === 'active' ? t('admin.deactivateTooltip') : t('admin.activateTooltip')}
                          style={{ padding: '6px', borderRadius: 'var(--radius-sm)', background: u.status === 'active' ? '#fef2f2' : '#ecfdf5', color: u.status === 'active' ? 'var(--red-500)' : 'var(--emerald-600)' }}
                        >
                          {u.status === 'active' ? <UserX size={15} /> : <UserCheck size={15} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '16px', borderTop: '1px solid var(--border-light)' }}>
              <button
                onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
                disabled={pagination.page <= 1}
                style={{ padding: '6px', borderRadius: 'var(--radius-sm)', background: 'none', color: pagination.page <= 1 ? 'var(--text-muted)' : 'var(--text-primary)' }}
              >
                <ChevronLeft size={18} />
              </button>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                {t('admin.page', { current: pagination.page, total: pagination.totalPages })}
              </span>
              <button
                onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
                disabled={pagination.page >= pagination.totalPages}
                style={{ padding: '6px', borderRadius: 'var(--radius-sm)', background: 'none', color: pagination.page >= pagination.totalPages ? 'var(--text-muted)' : 'var(--text-primary)' }}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}
