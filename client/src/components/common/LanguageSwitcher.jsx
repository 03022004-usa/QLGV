import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

export default function LanguageSwitcher({ light = false }) {
  const { i18n } = useTranslation();
  const currentLang = i18n.language?.startsWith('vi') ? 'vi' : 'en';

  const toggle = () => {
    i18n.changeLanguage(currentLang === 'vi' ? 'en' : 'vi');
  };

  return (
    <button
      onClick={toggle}
      title={currentLang === 'vi' ? 'Switch to English' : 'Chuyển sang Tiếng Việt'}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '6px 12px',
        borderRadius: 'var(--radius-sm)',
        background: light ? 'rgba(255,255,255,0.1)' : 'var(--slate-100)',
        color: light ? 'rgba(255,255,255,0.7)' : 'var(--text-secondary)',
        fontSize: '0.8125rem',
        fontWeight: 600,
        border: 'none',
        cursor: 'pointer',
        transition: 'all 0.15s',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = light ? 'rgba(255,255,255,0.18)' : 'var(--slate-200)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = light ? 'rgba(255,255,255,0.1)' : 'var(--slate-100)';
      }}
    >
      <Globe size={14} />
      {currentLang === 'vi' ? 'EN' : 'VI'}
    </button>
  );
}
