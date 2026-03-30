import { useState } from 'react';
import { Mail, User, MessageSquare, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import GuestHeader from '../../components/layout/GuestHeader';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import toast from 'react-hot-toast';

export default function ContactPage() {
  const { t } = useTranslation();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      return toast.error(t('validation.fillAllFields'));
    }
    setLoading(true);
    setTimeout(() => {
      toast.success(t('toast.contactSuccess'));
      setForm({ name: '', email: '', message: '' });
      setLoading(false);
    }, 1000);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-main)' }}>
      <GuestHeader />

      <section style={{ maxWidth: '600px', margin: '0 auto', padding: '60px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }} className="animate-fade-in">
          <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'var(--blue-50)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <MessageSquare size={28} color="var(--primary)" />
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: '12px' }}>
            {t('guest.contactTitle')}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.0625rem' }}>
            {t('guest.contactSubtitle')}
          </p>
        </div>

        <div
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-xl)',
            padding: '36px',
          }}
          className="animate-fade-in"
        >
          <form onSubmit={handleSubmit}>
            <Input
              label={t('auth.fullNameLabel')}
              icon={User}
              placeholder={t('auth.fullNamePlaceholder')}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              label={t('auth.emailLabel')}
              type="email"
              icon={Mail}
              placeholder="your@email.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '6px' }}>
                {t('guest.messageLabel')}
              </label>
              <textarea
                placeholder={t('guest.messagePlaceholder')}
                rows={5}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  resize: 'vertical',
                  fontSize: '0.9375rem',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  fontFamily: 'var(--font-body)',
                  transition: 'border-color 0.2s',
                }}
                onFocus={(e) => { e.target.style.borderColor = 'var(--primary)'; e.target.style.boxShadow = '0 0 0 3px var(--blue-100)'; }}
                onBlur={(e) => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; }}
              />
            </div>
            <Button type="submit" fullWidth loading={loading} size="lg">
              <Send size={16} /> {t('guest.sendRequest')}
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}
