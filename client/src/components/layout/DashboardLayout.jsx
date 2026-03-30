import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  GraduationCap, LayoutDashboard, Users, BookOpen, FileSpreadsheet,
  ClipboardList, CheckSquare, Settings, LogOut, Bell, User, ChevronDown,
  Menu, X, Shield, BarChart3, MessageSquare, Activity
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import LanguageSwitcher from '../common/LanguageSwitcher';

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const teacherMenuItems = [
    { icon: LayoutDashboard, label: t('nav.overview'), path: '/teacher' },
    { icon: BookOpen, label: t('nav.classManagement'), path: '/teacher/classes' },
    { icon: FileSpreadsheet, label: t('nav.gradeAnalysis'), path: '/teacher/grades' },
    { icon: ClipboardList, label: t('nav.rubric'), path: '/teacher/rubrics' },
    { icon: CheckSquare, label: t('nav.checklist'), path: '/teacher/checklists' },
    { icon: User, label: t('nav.profile'), path: '/teacher/profile' },
  ];

  const adminMenuItems = [
    { icon: LayoutDashboard, label: t('nav.dashboard'), path: '/admin' },
    { icon: Users, label: t('nav.users'), path: '/admin/users' },
    { icon: MessageSquare, label: t('nav.reports'), path: '/admin/reports' },
    { icon: Bell, label: t('nav.notifications'), path: '/admin/notifications' },
    { icon: Activity, label: t('nav.logs'), path: '/admin/logs' },
    { icon: BarChart3, label: t('nav.stats'), path: '/admin/stats' },
    { icon: Settings, label: t('nav.settings'), path: '/admin/settings' },
  ];

  const menuItems = user?.role === 'admin' ? adminMenuItems : teacherMenuItems;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    if (profileOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [profileOpen]);

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside
        style={{
          width: sidebarOpen ? '260px' : '72px',
          background: 'var(--primary-dark)',
          transition: 'width 0.3s ease',
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          zIndex: 50,
          overflow: 'hidden',
        }}
      >
        {/* Logo */}
        <div
          style={{
            padding: sidebarOpen ? '20px 24px' : '20px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <div
            style={{
              width: '36px',
              height: '36px',
              minWidth: '36px',
              background: 'rgba(255,255,255,0.15)',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <GraduationCap size={20} color="#fff" />
          </div>
          {sidebarOpen && (
            <span style={{ color: '#fff', fontWeight: 700, fontSize: '1.125rem', fontFamily: 'var(--font-display)', whiteSpace: 'nowrap' }}>
              EduAssess
            </span>
          )}
        </div>

        {/* Menu */}
        <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: sidebarOpen ? '10px 16px' : '10px',
                  justifyContent: sidebarOpen ? 'flex-start' : 'center',
                  borderRadius: 'var(--radius-md)',
                  color: isActive ? '#fff' : 'rgba(255,255,255,0.6)',
                  background: isActive ? 'rgba(255,255,255,0.12)' : 'transparent',
                  fontWeight: isActive ? 600 : 400,
                  fontSize: '0.9375rem',
                  transition: 'all 0.2s',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                <Icon size={20} />
                {sidebarOpen && item.label}
              </Link>
            );
          })}
        </nav>

        {/* Toggle */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          style={{
            padding: '16px',
            background: 'none',
            color: 'rgba(255,255,255,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderTop: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </aside>

      {/* Main */}
      <div
        style={{
          flex: 1,
          marginLeft: sidebarOpen ? '260px' : '72px',
          transition: 'margin-left 0.3s ease',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Top bar */}
        <header
          style={{
            height: '64px',
            background: 'rgba(255,255,255,0.92)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid var(--border-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            padding: '0 28px',
            position: 'sticky',
            top: 0,
            zIndex: 40,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <LanguageSwitcher />
          <div ref={profileRef} style={{ position: 'relative' }}>
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '6px 12px',
                borderRadius: 'var(--radius-md)',
                background: 'none',
                transition: 'background 0.15s',
              }}
            >
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  background: 'var(--primary-lighter)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                }}
              >
                {user?.full_name?.charAt(0) || 'U'}
              </div>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {user?.full_name || t('common.user')}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {user?.role === 'admin' ? t('nav.administrator') : t('nav.teacher')}
                </div>
              </div>
              <ChevronDown size={16} color="var(--text-muted)" />
            </button>

            {profileOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '4px',
                  background: 'var(--bg-card)',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border)',
                  minWidth: '200px',
                  animation: 'scaleIn 0.15s ease-out',
                  overflow: 'hidden',
                }}
              >
                <Link
                  to={user?.role === 'admin' ? '/admin' : '/teacher/profile'}
                  onClick={() => setProfileOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '12px 16px',
                    color: 'var(--text-primary)',
                    fontSize: '0.875rem',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--slate-50)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <User size={16} /> {t('nav.profile')}
                </Link>
                <button
                  onClick={handleLogout}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '12px 16px',
                    width: '100%',
                    background: 'none',
                    color: 'var(--red-500)',
                    fontSize: '0.875rem',
                    borderTop: '1px solid var(--border-light)',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--slate-50)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <LogOut size={16} /> {t('nav.logout')}
                </button>
              </div>
            )}
          </div>
          </div>
        </header>

        {/* Content */}
        <main style={{ flex: 1, padding: '28px' }}>
          {children}
        </main>
      </div>
    </div>
  );
}
