import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useTranslation } from 'react-i18next';

// Guest
import HomePage from './pages/guest/HomePage';
import GuidePage from './pages/guest/GuidePage';

// Auth
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Teacher
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import ClassesPage from './pages/teacher/ClassesPage';
import GradesPage from './pages/teacher/GradesPage';
import RubricsPage from './pages/teacher/RubricsPage';
import ChecklistPage from './pages/teacher/ChecklistPage';
import ProfilePage from './pages/teacher/ProfilePage';

// Admin
import AdminDashboard from './pages/admin/AdminDashboard';
import UsersPage from './pages/admin/UsersPage';
import LogsPage from './pages/admin/LogsPage';
import NotificationsPage from './pages/admin/NotificationsPage';
import ReportsPage from './pages/admin/ReportsPage';
import StatsPage from './pages/admin/StatsPage';
import SettingsPage from './pages/admin/SettingsPage';

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  const { t } = useTranslation();

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '40px', height: '40px', border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
          <p style={{ color: 'var(--text-secondary)' }}>{t('common.loading')}</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/teacher'} replace />;
  }

  return children;
}

function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/teacher'} replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<HomePage />} />
      <Route path="/guide" element={<GuidePage />} />

      {/* Auth */}
      <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
      <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />

      {/* Teacher */}
      <Route path="/teacher" element={<ProtectedRoute roles={['teacher', 'admin']}><TeacherDashboard /></ProtectedRoute>} />
      <Route path="/teacher/classes" element={<ProtectedRoute roles={['teacher', 'admin']}><ClassesPage /></ProtectedRoute>} />
      <Route path="/teacher/grades" element={<ProtectedRoute roles={['teacher', 'admin']}><GradesPage /></ProtectedRoute>} />
      <Route path="/teacher/rubrics" element={<ProtectedRoute roles={['teacher', 'admin']}><RubricsPage /></ProtectedRoute>} />
      <Route path="/teacher/checklists" element={<ProtectedRoute roles={['teacher', 'admin']}><ChecklistPage /></ProtectedRoute>} />
      <Route path="/teacher/profile" element={<ProtectedRoute roles={['teacher', 'admin']}><ProfilePage /></ProtectedRoute>} />

      {/* Admin */}
      <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><UsersPage /></ProtectedRoute>} />
      <Route path="/admin/logs" element={<ProtectedRoute roles={['admin']}><LogsPage /></ProtectedRoute>} />
      <Route path="/admin/notifications" element={<ProtectedRoute roles={['admin']}><NotificationsPage /></ProtectedRoute>} />
      <Route path="/admin/reports" element={<ProtectedRoute roles={['admin']}><ReportsPage /></ProtectedRoute>} />
      <Route path="/admin/stats" element={<ProtectedRoute roles={['admin']}><StatsPage /></ProtectedRoute>} />
      <Route path="/admin/settings" element={<ProtectedRoute roles={['admin']}><SettingsPage /></ProtectedRoute>} />

      {/* 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
