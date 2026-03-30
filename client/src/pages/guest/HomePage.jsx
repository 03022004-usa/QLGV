import { Link } from 'react-router-dom';
import {
  GraduationCap, BookOpen, FileSpreadsheet, ClipboardList,
  ChevronRight, CheckSquare, HelpCircle, Zap, ArrowRight
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import GuestHeader from '../../components/layout/GuestHeader';
import Button from '../../components/common/Button';

export default function HomePage() {
  const { t } = useTranslation();

  const features = [
    {
      icon: BookOpen,
      title: t('guest.feature1Title'),
      desc: t('guest.feature1Desc'),
    },
    {
      icon: FileSpreadsheet,
      title: t('guest.feature2Title'),
      desc: t('guest.feature2Desc'),
    },
    {
      icon: ClipboardList,
      title: t('guest.feature3Title'),
      desc: t('guest.feature3Desc'),
    },
    {
      icon: CheckSquare,
      title: t('guest.feature4Title'),
      desc: t('guest.feature4Desc'),
    },
    {
      icon: HelpCircle,
      title: t('guest.feature5Title'),
      desc: t('guest.feature5Desc'),
    },
    {
      icon: Zap,
      title: t('guest.feature6Title'),
      desc: t('guest.feature6Desc'),
    },
  ];
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-main)' }}>
      <GuestHeader />

      {/* Hero */}
      <section
        style={{
          position: 'relative',
          overflow: 'hidden',
          padding: '80px 24px 100px',
          background: 'var(--primary-dark)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse at 30% 50%, rgba(59,130,246,0.15) 0%, transparent 70%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '-200px',
            right: '-100px',
            width: '500px',
            height: '500px',
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.04)',
          }}
        />
        <div
          style={{
            maxWidth: '900px',
            margin: '0 auto',
            textAlign: 'center',
            position: 'relative',
            zIndex: 1,
          }}
          className="animate-fade-in"
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: 'rgba(255,255,255,0.08)',
              borderRadius: '100px',
              padding: '6px 16px',
              fontSize: '0.8125rem',
              color: 'rgba(255,255,255,0.7)',
              marginBottom: '28px',
            }}
          >
            <Zap size={14} /> {t('guest.newVersion2026')}
          </div>
          <h1
            style={{
              fontSize: '3.25rem',
              fontWeight: 700,
              fontFamily: 'var(--font-display)',
              color: '#fff',
              lineHeight: 1.15,
              marginBottom: '20px',
              letterSpacing: '-0.02em',
            }}
          >
            {t('guest.heroTitle').split('\n').map((line, i) => <span key={i}>{line}<br /></span>)}
          </h1>
          <p
            style={{
              fontSize: '1.125rem',
              color: 'rgba(255,255,255,0.55)',
              maxWidth: '600px',
              margin: '0 auto 36px',
              lineHeight: 1.7,
            }}
          >
            {t('guest.heroSubtitle')}
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Link to="/register">
              <Button size="lg" style={{ background: '#fff', color: 'var(--primary-dark)', padding: '14px 32px' }}>
                {t('guest.startFree')} <ArrowRight size={18} />
              </Button>
            </Link>
            <Link to="/guide">
              <Button variant="ghost" size="lg" style={{ color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.15)', padding: '14px 28px' }}>
                {t('guest.learnMore')}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '80px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: '12px' }}>
            {t('guest.featuresTitle')}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.0625rem', maxWidth: '500px', margin: '0 auto' }}>
            {t('guest.featuresSubtitle')}
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '20px',
          }}
        >
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <div
                key={i}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '28px',
                  transition: 'border-color 0.2s, transform 0.2s',
                  animation: `fadeIn 0.4s ease-out ${i * 0.08}s forwards`,
                  opacity: 0,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--blue-200)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-light)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--blue-50)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '16px',
                  }}
                >
                  <Icon size={22} color="var(--primary)" />
                </div>
                <h3 style={{ fontSize: '1.0625rem', fontWeight: 600, marginBottom: '8px' }}>
                  {feature.title}
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: 1.6 }}>
                  {feature.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section
        style={{
          background: 'var(--primary-dark)',
          padding: '64px 24px',
          textAlign: 'center',
        }}
      >
        <h2 style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: '#fff', marginBottom: '12px' }}>
          {t('guest.ctaTitle')}
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.55)', marginBottom: '28px', fontSize: '1.0625rem' }}>
          {t('guest.ctaSubtitle')}
        </p>
        <Link to="/register">
          <Button size="lg" style={{ background: '#fff', color: 'var(--primary-dark)', padding: '14px 36px' }}>
            {t('guest.registerFree')} <ChevronRight size={18} />
          </Button>
        </Link>
      </section>

      {/* Footer */}
      <footer style={{ padding: '32px 24px', borderTop: '1px solid var(--border-light)', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
          {t('guest.footerCopyright')}
        </p>
      </footer>
    </div>
  );
}
