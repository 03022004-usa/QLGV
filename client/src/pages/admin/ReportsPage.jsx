import { useState, useEffect } from 'react';
import { Flag, CheckCircle, XCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function ReportsPage() {
  const { t, i18n } = useTranslation();
  const [reports, setReports] = useState([]);
  const [filter, setFilter] = useState('pending');

  useEffect(() => { loadReports(); }, [filter]);

  const loadReports = async () => {
    try {
      const { data } = await api.get('/admin/reports', { params: { status: filter } });
      setReports(data.reports || []);
    } catch {}
  };

  const handleUpdate = async (id, status) => {
    try {
      await api.put(`/admin/reports/${id}`, { status });
      toast.success(t('toast.statusUpdated'));
      loadReports();
    } catch { toast.error(t('toast.updateError')); }
  };

  const statusLabel = { pending: t('admin.pendingStatus2'), reviewed: t('admin.reviewedStatus'), resolved: t('admin.resolvedStatus'), dismissed: t('admin.dismissedStatus') };

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '24px' }}>{t('admin.violationReportsTitle')}</h1>

        <div style={{ display: 'flex', gap: '4px', marginBottom: '20px' }}>
          {['pending', 'reviewed', 'resolved', 'dismissed', 'all'].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              style={{
                padding: '8px 16px', borderRadius: 'var(--radius-sm)', fontSize: '0.8125rem', fontWeight: 500,
                background: filter === s ? 'var(--primary)' : 'var(--bg-card)',
                color: filter === s ? '#fff' : 'var(--text-secondary)',
                border: filter === s ? 'none' : '1px solid var(--border)',
              }}>
              {statusLabel[s] || t('common.all')}
            </button>
          ))}
        </div>

        {reports.length === 0 ? (
          <Card style={{ textAlign: 'center', padding: '48px' }}>
            <Flag size={40} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
            <p style={{ color: 'var(--text-secondary)' }}>{t('admin.noReports')}</p>
          </Card>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {reports.map(r => (
              <Card key={r.id} padding="16px 20px">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontWeight: 600, marginBottom: '4px' }}>{t('admin.reportNumber', { id: r.id })}</div>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>{r.reason}</p>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {t('admin.reportedBy')} {r.reporter?.full_name} | {new Date(r.createdAt).toLocaleString(i18n.language === 'vi' ? 'vi-VN' : 'en-US')}
                    </span>
                  </div>
                  {r.status === 'pending' && (
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => handleUpdate(r.id, 'resolved')} style={{ padding: '6px', borderRadius: 'var(--radius-sm)', background: '#ecfdf5', color: 'var(--emerald-600)' }}>
                        <CheckCircle size={16} />
                      </button>
                      <button onClick={() => handleUpdate(r.id, 'dismissed')} style={{ padding: '6px', borderRadius: 'var(--radius-sm)', background: '#fef2f2', color: 'var(--red-500)' }}>
                        <XCircle size={16} />
                      </button>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
