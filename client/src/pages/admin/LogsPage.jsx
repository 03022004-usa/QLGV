import { useState, useEffect } from 'react';
import { Activity, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/common/Card';
import api from '../../services/api';

export default function LogsPage() {
  const { t, i18n } = useTranslation();
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [actionFilter, setActionFilter] = useState('');

  useEffect(() => { loadLogs(); }, [pagination.page, actionFilter]);

  const loadLogs = async () => {
    try {
      const { data } = await api.get('/admin/logs', { params: { page: pagination.page, action: actionFilter } });
      setLogs(data.logs || []);
      setPagination(p => ({ ...p, ...data.pagination }));
    } catch {}
  };

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '24px' }}>{t('admin.systemLogsTitle')}</h1>

        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
          <select value={actionFilter} onChange={(e) => { setActionFilter(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
            style={{ padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', outline: 'none', background: 'var(--bg-card)' }}>
            <option value="">{t('admin.allActions')}</option>
            <option value="LOGIN">{t('admin.loginAction')}</option>
            <option value="LOGOUT">{t('admin.logoutAction')}</option>
          </select>
        </div>

        <Card padding="0">
          <div style={{ overflow: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ background: 'var(--slate-50)', borderBottom: '1px solid var(--border-light)' }}>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>{t('admin.timeColumn')}</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>{t('admin.userColumn')}</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>{t('admin.actionColumn')}</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>{t('admin.ipColumn')}</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>{t('admin.detailsColumn')}</th>
                </tr>
              </thead>
              <tbody>
                {logs.map(log => (
                  <tr key={log.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.8125rem', whiteSpace: 'nowrap' }}>
                      {new Date(log.createdAt).toLocaleString(i18n.language === 'vi' ? 'vi-VN' : 'en-US')}
                    </td>
                    <td style={{ padding: '12px 16px' }}>{log.user?.full_name || '---'}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ padding: '2px 10px', borderRadius: '100px', fontSize: '0.75rem', fontWeight: 500, background: 'var(--blue-50)', color: 'var(--primary)' }}>
                        {log.action}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-muted)', fontFamily: 'monospace', fontSize: '0.8125rem' }}>{log.ip_address || '---'}</td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.8125rem', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {log.details || '---'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination.totalPages > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '16px', borderTop: '1px solid var(--border-light)' }}>
              <button onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))} disabled={pagination.page <= 1}
                style={{ padding: '6px', borderRadius: 'var(--radius-sm)', background: 'none', color: pagination.page <= 1 ? 'var(--text-muted)' : 'var(--text-primary)' }}>
                <ChevronLeft size={18} />
              </button>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t('admin.page', { current: pagination.page, total: pagination.totalPages })}</span>
              <button onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))} disabled={pagination.page >= pagination.totalPages}
                style={{ padding: '6px', borderRadius: 'var(--radius-sm)', background: 'none', color: pagination.page >= pagination.totalPages ? 'var(--text-muted)' : 'var(--text-primary)' }}>
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}
