import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Users, FileSpreadsheet, ClipboardList, Plus, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/common/Card';
import api from '../../services/api';

export default function TeacherDashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [stats, setStats] = useState({ classes: 0, students: 0, sheets: 0, rubrics: 0 });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [classRes, rubricRes] = await Promise.all([
        api.get('/classes'),
        api.get('/rubrics'),
      ]);
      const classes = classRes.data.classes || [];
      const classIds = classes.map(c => c.id);

      let sheetsCount = 0;
      if (classIds.length > 0) {
        try {
          const analyticsRes = await api.get('/grades/analytics', { params: { class_ids: classIds.join(',') } });
          const analytics = analyticsRes.data.analytics || [];
          sheetsCount = analytics.reduce((acc, cls) => acc + (cls.sheets?.length || 0), 0);
        } catch {}
      }

      setStats({
        classes: classes.length,
        students: classes.reduce((acc, c) => acc + (c.student_count || 0), 0),
        sheets: sheetsCount,
        rubrics: (rubricRes.data.rubrics || []).length,
      });
    } catch {}
  };

  const statCards = [
    { icon: BookOpen, label: t('teacher.classesLabel'), value: stats.classes, color: 'var(--blue-500)', bg: 'var(--blue-50)', to: '/teacher/classes' },
    { icon: Users, label: t('teacher.studentsLabel'), value: stats.students, color: 'var(--emerald-600)', bg: '#ecfdf5', to: '/teacher/classes' },
    { icon: FileSpreadsheet, label: t('teacher.gradeSheetsLabel'), value: stats.sheets, color: 'var(--amber-500)', bg: '#fffbeb', to: '/teacher/grades' },
    { icon: ClipboardList, label: t('teacher.rubricsLabel'), value: stats.rubrics, color: '#8b5cf6', bg: '#f5f3ff', to: '/teacher/rubrics' },
  ];

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '4px' }}>
            {t('teacher.welcomeBack', { name: user?.full_name })}
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            {t('teacher.welcomeMessage')}
          </p>
        </div>

        {/* Stat cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '32px' }}>
          {statCards.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <Link to={stat.to} key={i} style={{ textDecoration: 'none', color: 'inherit' }}>
                <Card
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    transition: 'border-color 0.2s, transform 0.2s',
                    cursor: 'pointer',
                  }}
                  padding="20px 24px"
                >
                  <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', background: stat.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={24} color={stat.color} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '2px' }}>{stat.label}</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stat.value}</div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>

        {/* Quick actions */}
        <Card>
          <h3 style={{ fontSize: '1.0625rem', fontWeight: 600, marginBottom: '16px' }}>{t('teacher.quickActions')}</h3>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Link to="/teacher/classes" style={{ textDecoration: 'none' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '12px 20px',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--text-primary)',
                  fontSize: '0.9375rem',
                  fontWeight: 500,
                  transition: 'all 0.15s',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.color = 'var(--primary)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
              >
                <Plus size={18} /> {t('teacher.createNewClass')}
              </div>
            </Link>
            <Link to="/teacher/grades" style={{ textDecoration: 'none' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '12px 20px',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--text-primary)',
                  fontSize: '0.9375rem',
                  fontWeight: 500,
                  transition: 'all 0.15s',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.color = 'var(--primary)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
              >
                <FileSpreadsheet size={18} /> {t('teacher.importGrades')}
              </div>
            </Link>
            <Link to="/teacher/rubrics" style={{ textDecoration: 'none' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '12px 20px',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--text-primary)',
                  fontSize: '0.9375rem',
                  fontWeight: 500,
                  transition: 'all 0.15s',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.color = 'var(--primary)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
              >
                <ClipboardList size={18} /> {t('teacher.createRubric')}
              </div>
            </Link>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
