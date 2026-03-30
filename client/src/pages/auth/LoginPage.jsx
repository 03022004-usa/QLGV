import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, GraduationCap, Home } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';

export default function LoginPage() {
  const { t } = useTranslation();
  const [form, setForm] = useState({ email: '', password: '', remember: false });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { login } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const errs = {};
    if (!form.email) errs.email = t('validation.emailRequired');
    if (!form.password) errs.password = t('validation.passwordRequired');
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const data = await login(form.email, form.password, form.remember);
      toast.success(t('toast.loginSuccess'));
      navigate(data.user.role === 'admin' ? '/admin' : '/teacher');
    } catch (err) {
      const msg = err.response?.data?.message || t('toast.loginError');
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        background: 'var(--slate-50)',
      }}
    >
      {/* Left - Decorative */}
      <div
        style={{
          flex: '0 0 45%',
          background: 'var(--primary-dark)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '60px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '-120px',
            right: '-120px',
            width: '400px',
            height: '400px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.03)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '-80px',
            left: '-80px',
            width: '300px',
            height: '300px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.02)',
          }}
        />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '48px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                background: 'rgba(255,255,255,0.12)',
                borderRadius: 'var(--radius-lg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <GraduationCap size={28} color="#fff" />
            </div>
            <span style={{ color: '#fff', fontSize: '1.5rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
              EduAssess
            </span>
          </div>
          <h1
            style={{
              color: '#fff',
              fontSize: '2.5rem',
              fontWeight: 700,
              fontFamily: 'var(--font-display)',
              lineHeight: 1.2,
              marginBottom: '20px',
            }}
          >
            {t('auth.platformTitle').split('\n').map((line, i) => <span key={i}>{line}<br /></span>)}
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '1.0625rem', lineHeight: 1.7, maxWidth: '420px' }}>
            {t('auth.platformDescription')}
          </p>
        </div>
      </div>

      {/* Right - Form */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px',
        }}
      >
        <div style={{ width: '100%', maxWidth: '420px' }} className="animate-fade-in">
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.875rem',
              color: 'var(--text-secondary)',
              marginBottom: '24px',
              textDecoration: 'none',
              fontWeight: 500,
            }}
          >
            <Home size={16} />
            {t('auth.backToHome')}
          </Link>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '8px' }}>{t('auth.loginTitle')}</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>
            {t('auth.loginSubtitle')}
          </p>

          <form onSubmit={handleSubmit}>
            <Input
              label={t('auth.emailLabel')}
              type="email"
              icon={Mail}
              placeholder="your@email.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              error={errors.email}
            />
            <Input
              label={t('auth.passwordLabel')}
              type="password"
              icon={Lock}
              placeholder={t('auth.passwordPlaceholder')}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              error={errors.password}
            />

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '24px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={form.remember}
                  onChange={(e) => setForm({ ...form, remember: e.target.checked })}
                  style={{ width: '16px', height: '16px', accentColor: 'var(--primary)' }}
                />
                {t('auth.rememberMe')}
              </label>
            </div>

            <Button type="submit" fullWidth loading={loading} size="lg">
              {t('auth.loginButton')}
            </Button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.9375rem', color: 'var(--text-secondary)' }}>
            {t('auth.noAccount')}{' '}
            <Link to="/register" style={{ fontWeight: 600 }}>{t('auth.registerNow')}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
