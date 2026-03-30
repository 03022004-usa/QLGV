import { useState, useEffect } from 'react';
import { BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/common/Card';
import api from '../../services/api';

export default function StatsPage() {
  const { t } = useTranslation();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/admin/stats').then(res => setData(res.data)).catch(() => {});
  }, []);

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '24px' }}>{t('admin.systemStatsTitle')}</h1>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <Card>
            <h3 style={{ fontSize: '1.0625rem', fontWeight: 600, marginBottom: '16px' }}>{t('admin.usersByRoleTitle')}</h3>
            {data?.usersByRole?.length > 0 ? (
              <div style={{ height: '260px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.usersByRole.map(r => ({ name: r.role === 'admin' ? 'Admin' : t('admin.teacherRole'), count: parseInt(r.count || 0) }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="var(--primary)" radius={[4, 4, 0, 0]} name={t('admin.countLabel')} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>{t('common.noData')}</p>
            )}
          </Card>

          <Card>
            <h3 style={{ fontSize: '1.0625rem', fontWeight: 600, marginBottom: '16px' }}>{t('admin.topTeachersTitle')}</h3>
            {data?.classesPerTeacher?.length > 0 ? (
              <div style={{ height: '260px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.classesPerTeacher.map(item => ({ name: item.teacher?.full_name || '---', count: parseInt(item.class_count || 0) }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="var(--emerald-500)" radius={[4, 4, 0, 0]} name={t('admin.classCountLabel')} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>{t('common.noData')}</p>
            )}
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
