import { Loader2 } from 'lucide-react';

const variants = {
  primary: {
    background: 'var(--primary)',
    color: '#fff',
    border: 'none',
  },
  secondary: {
    background: 'var(--bg-card)',
    color: 'var(--text-primary)',
    border: '1px solid var(--border)',
  },
  danger: {
    background: 'var(--red-500)',
    color: '#fff',
    border: 'none',
  },
  ghost: {
    background: 'transparent',
    color: 'var(--primary)',
    border: 'none',
  },
};

const sizes = {
  sm: { padding: '6px 14px', fontSize: '0.8125rem' },
  md: { padding: '10px 20px', fontSize: '0.9375rem' },
  lg: { padding: '12px 28px', fontSize: '1rem' },
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  style = {},
  ...props
}) {
  const v = variants[variant] || variants.primary;
  const s = sizes[size] || sizes.md;

  return (
    <button
      disabled={disabled || loading}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        borderRadius: 'var(--radius-md)',
        fontWeight: 600,
        transition: 'all 0.2s ease',
        opacity: disabled || loading ? 0.6 : 1,
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        width: fullWidth ? '100%' : 'auto',
        letterSpacing: '0.01em',
        ...v,
        ...s,
        ...style,
      }}
      onMouseEnter={(e) => {
        if (!disabled && !loading) {
          e.target.style.opacity = '0.85';
          e.target.style.transform = 'translateY(-1px)';
        }
      }}
      onMouseLeave={(e) => {
        e.target.style.opacity = disabled || loading ? '0.6' : '1';
        e.target.style.transform = 'translateY(0)';
      }}
      {...props}
    >
      {loading && <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />}
      {children}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </button>
  );
}
