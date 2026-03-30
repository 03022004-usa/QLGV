export default function Card({ children, style = {}, padding = '24px', ...props }) {
  return (
    <div
      style={{
        background: 'var(--bg-card)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border-light)',
        padding,
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}
