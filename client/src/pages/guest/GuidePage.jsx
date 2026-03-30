import { BookOpen, UserPlus, FolderOpen, FileSpreadsheet, ClipboardList, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import GuestHeader from '../../components/layout/GuestHeader';

export default function GuidePage() {
  const { t } = useTranslation();

  const steps = [
    {
      icon: UserPlus,
      title: t('guest.step1Title'),
      desc: t('guest.step1Desc'),
    },
    {
      icon: FolderOpen,
      title: t('guest.step2Title'),
      desc: t('guest.step2Desc'),
    },
    {
      icon: FileSpreadsheet,
      title: t('guest.step3Title'),
      desc: t('guest.step3Desc'),
    },
    {
      icon: ClipboardList,
      title: t('guest.step4Title'),
      desc: t('guest.step4Desc'),
    },
  ];

  const faqs = [
    { q: t('guest.faq1Q'), a: t('guest.faq1A') },
    { q: t('guest.faq2Q'), a: t('guest.faq2A') },
    { q: t('guest.faq3Q'), a: t('guest.faq3A') },
    { q: t('guest.faq4Q'), a: t('guest.faq4A') },
  ];
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-main)' }}>
      <GuestHeader />

      <section style={{ maxWidth: '800px', margin: '0 auto', padding: '60px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: '56px' }} className="animate-fade-in">
          <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'var(--blue-50)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <BookOpen size={28} color="var(--primary)" />
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: '12px' }}>
            {t('guest.guideTitle')}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.0625rem' }}>
            {t('guest.guideSubtitle')}
          </p>
        </div>

        {/* Steps */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '64px' }}>
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  gap: '20px',
                  padding: '24px',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-lg)',
                  animation: `fadeIn 0.4s ease-out ${i * 0.1}s forwards`,
                  opacity: 0,
                }}
              >
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    minWidth: '48px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--blue-50)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.125rem',
                    fontWeight: 700,
                    color: 'var(--primary)',
                  }}
                >
                  {i + 1}
                </div>
                <div>
                  <h3 style={{ fontSize: '1.0625rem', fontWeight: 600, marginBottom: '6px' }}>{step.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: 1.6 }}>{step.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* FAQ */}
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: '24px' }}>
          {t('guest.faqTitle')}
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {faqs.map((faq, i) => (
            <details
              key={i}
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
              }}
            >
              <summary
                style={{
                  padding: '16px 20px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '0.9375rem',
                  listStyle: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                {faq.q}
                <ChevronRight size={16} color="var(--text-muted)" />
              </summary>
              <div style={{ padding: '0 20px 16px', color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: 1.6 }}>
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
