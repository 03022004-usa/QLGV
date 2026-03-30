import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function Input({
  label,
  error,
  icon: Icon,
  type = 'text',
  style = {},
  containerStyle = {},
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';

  return (
    <div style={{ marginBottom: '16px', ...containerStyle }}>
      {label && (
        <label
          style={{
            display: 'block',
            fontSize: '0.875rem',
            fontWeight: 500,
            color: 'var(--text-primary)',
            marginBottom: '6px',
          }}
        >
          {label}
        </label>
      )}
      <div style={{ position: 'relative' }}>
        {Icon && (
          <div
            style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
              display: 'flex',
            }}
          >
            <Icon size={18} />
          </div>
        )}
        <input
          type={isPassword && showPassword ? 'text' : type}
          style={{
            width: '100%',
            padding: '10px 14px',
            paddingLeft: Icon ? '40px' : '14px',
            paddingRight: isPassword ? '40px' : '14px',
            border: `1px solid ${error ? 'var(--red-500)' : 'var(--border)'}`,
            borderRadius: 'var(--radius-md)',
            fontSize: '0.9375rem',
            color: 'var(--text-primary)',
            background: 'var(--bg-card)',
            outline: 'none',
            transition: 'border-color 0.2s, box-shadow 0.2s',
            ...style,
          }}
          onFocus={(e) => {
            e.target.style.borderColor = 'var(--primary)';
            e.target.style.boxShadow = '0 0 0 3px var(--blue-100)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = error ? 'var(--red-500)' : 'var(--border)';
            e.target.style.boxShadow = 'none';
          }}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              display: 'flex',
              padding: '2px',
            }}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && (
        <p style={{ color: 'var(--red-500)', fontSize: '0.8125rem', marginTop: '4px' }}>
          {error}
        </p>
      )}
    </div>
  );
}
