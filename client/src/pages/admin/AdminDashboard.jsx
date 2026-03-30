import { useState, useEffect } from 'react';
import { Users, BookOpen, Activity, UserCheck, FileSpreadsheet, Wifi } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/common/Card';
import api from '../../services/api';

export default function AdminDashboard() {
  const { t, i18n } = useTranslation();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/admin/dashboard').then(res => setData(res.data)).catch(() => {});
  }, []);

  const stats = data?.stats || {};
  const statCards = [
    { icon: Users, label: t('admin.totalUsersLabel'), value: stats.totalUsers || 0, color: 'var(--blue-500)', bg: 'var(--blue-50)' },
    { icon: UserCheck, label: t('admin.activeUsersLabel'), value: stats.activeUsers || 0, color: 'var(--emerald-600)', bg: '#ecfdf5' },
    { icon: Wifi, label: t('admin.onlineTodayLabel'), value: stats.onlineToday || 0, color: '#8b5cf6', bg: '#f5f3ff' },
    { icon: BookOpen, label: t('admin.totalClassesLabel'), value: stats.totalClasses || 0, color: 'var(--amber-500)', bg: '#fffbeb' },
    { icon: FileSpreadsheet, label: t('admin.totalGradeSheetsLabel'), value: stats.totalGradeSheets || 0, color: '#ec4899', bg: '#fdf2f8' },
  ];

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '24px' }}>{t('admin.adminDashboardTitle')}</h1>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '28px' }}>
          {statCards.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <Card key={i} padding="20px">
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: 'var(--radius-md)', background: stat.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={22} color={stat.color} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{stat.label}</div>
                    <div style={{ fontSize: '1.375rem', fontWeight: 700 }}>{stat.value}</div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Recent logins */}
        <Card>
          <h3 style={{ fontSize: '1.0625rem', fontWeight: 600, marginBottom: '16px' }}>{t('admin.recentLoginsTitle')}</h3>
          {data?.recentLogins?.length > 0 ? (
            <div style={{ border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ background: 'var(--slate-50)' }}>
                    <th style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600 }}>{t('admin.userColumn')}</th>
                    <th style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600 }}>{t('admin.emailColumn')}</th>
                    <th style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600 }}>{t('admin.timeColumn')}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentLogins.map((log, i) => (
                    <tr key={i} style={{ borderTop: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '10px 16px' }}>{log.user?.full_name || '---'}</td>
                      <td style={{ padding: '10px 16px', color: 'var(--text-muted)' }}>{log.user?.email || '---'}</td>
                      <td style={{ padding: '10px 16px', color: 'var(--text-muted)' }}>
                        {new Date(log.createdAt).toLocaleString(i18n.language === 'vi' ? 'vi-VN' : 'en-US')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{t('common.noData')}</p>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}
