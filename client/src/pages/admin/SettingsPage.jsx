import { useState, useEffect } from 'react';
import { Settings, Save } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { t } = useTranslation();

  const DEFAULT_CONFIGS = [
    { key: 'session_timeout', description: t('admin.sessionTimeoutDesc'), value: '60' },
    { key: 'max_upload_size', description: t('admin.maxUploadSizeDesc'), value: '10' },
    { key: 'log_retention_days', description: t('admin.logRetentionDesc'), value: '90' },
  ];

  const [configs, setConfigs] = useState([]);
  const [saving, setSaving] = useState(null);

  useEffect(() => { loadConfigs(); }, []);

  const loadConfigs = async () => {
    try {
      const { data } = await api.get('/admin/configs');
      const existing = data.configs || [];
      const merged = DEFAULT_CONFIGS.map(dc => {
        const found = existing.find(c => c.key === dc.key);
        return found ? { ...dc, ...found } : dc;
      });
      setConfigs(merged);
    } catch {}
  };

  const handleSave = async (config) => {
    setSaving(config.key);
    try {
      await api.put('/admin/configs', { key: config.key, value: config.value, description: config.description });
      toast.success(t('toast.configSaved'));
    } catch { toast.error(t('toast.configSaveError')); }
    finally { setSaving(null); }
  };

  const updateConfig = (key, value) => {
    setConfigs(prev => prev.map(c => c.key === key ? { ...c, value } : c));
  };

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '24px' }}>{t('admin.systemConfigTitle')}</h1>

        <Card>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {configs.map(config => (
              <div key={config.key} style={{ display: 'flex', gap: '16px', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border-light)' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 500, fontSize: '0.9375rem', marginBottom: '2px' }}>{config.description}</div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{config.key}</div>
                </div>
                <input
                  value={config.value || ''}
                  onChange={(e) => updateConfig(config.key, e.target.value)}
                  style={{ width: '280px', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', outline: 'none' }}
                />
                <Button size="sm" onClick={() => handleSave(config)} loading={saving === config.key}>
                  <Save size={14} />
                </Button>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
