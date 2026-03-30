import { useState, useEffect, useCallback, useRef } from 'react';
import { BookOpen, Plus, Search, MoreVertical, Users, Archive, Trash2, Edit3, Eye, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function ClassesPage() {
  const { t } = useTranslation();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('active');
  const [showCreate, setShowCreate] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [editingClass, setEditingClass] = useState(null);
  const [form, setForm] = useState({ name: '', code: '', school_year: '', description: '' });
  const [studentsText, setStudentsText] = useState('');
  const [saving, setSaving] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const debounceTimer = useRef(null);

  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(debounceTimer.current);
  }, [search]);

  useEffect(() => { loadClasses(); }, [filter, debouncedSearch]);

  const loadClasses = async () => {
    try {
      const { data } = await api.get('/classes', { params: { status: filter, search: debouncedSearch } });
      setClasses(data.classes || []);
    } catch { toast.error(t('toast.dataLoadError')); }
    finally { setLoading(false); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name) return toast.error(t('validation.classNameRequired'));
    setSaving(true);
    try {
      const students = studentsText
        .split('\n')
        .filter(Boolean)
        .map((line, i) => {
          const parts = line.split(/[,\t]+/);
          return { student_name: parts[0]?.trim(), student_code: parts[1]?.trim() || '' };
        });

      await api.post('/classes', { ...form, students });
      toast.success(t('toast.classCreated'));
      setShowCreate(false);
      setForm({ name: '', code: '', school_year: '', description: '' });
      setStudentsText('');
      loadClasses();
    } catch (err) { toast.error(err.response?.data?.message || t('toast.classCreateError')); }
    finally { setSaving(false); }
  };

  const handleArchive = async (cls, action) => {
    const messages = {
      delete: t('teacher.confirmDeleteClass'),
      archive: t('teacher.confirmArchiveClass'),
      restore: t('teacher.confirmRestoreClass'),
    };
    if (!confirm(messages[action] || t('teacher.confirmAction'))) return;
    try {
      await api.put(`/classes/${cls.id}/archive`, { action });
      const toastMsg = {
        delete: t('toast.classDeleted'),
        archive: t('toast.classArchived'),
        restore: t('toast.classRestored'),
      };
      toast.success(toastMsg[action] || t('toast.operationSuccess'));
      loadClasses();
    } catch (err) { toast.error(err.response?.data?.message || t('toast.operationError')); }
  };

  const loadDetail = async (id) => {
    try {
      const { data } = await api.get(`/classes/${id}`);
      setShowDetail(data.class);
    } catch { toast.error(t('toast.detailLoadError')); }
  };

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '4px' }}>{t('teacher.classManagementTitle')}</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>{t('teacher.classManagementSubtitle')}</p>
          </div>
          <Button onClick={() => setShowCreate(true)}>
            <Plus size={18} /> {t('teacher.createClassButton')}
          </Button>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', alignItems: 'center' }}>
          <div style={{ flex: 1, maxWidth: '320px', position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              placeholder={t('teacher.searchClass')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%', padding: '10px 14px 10px 40px', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)', fontSize: '0.9375rem', outline: 'none',
                background: 'var(--bg-card)',
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: '4px' }}>
            {[
              { value: 'active', label: t('teacher.activeFilter') },
              { value: 'archived', label: t('teacher.archivedFilter') },
              { value: 'all', label: t('common.all') },
            ].map(f => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                style={{
                  padding: '8px 16px', borderRadius: 'var(--radius-sm)', fontSize: '0.8125rem', fontWeight: 500,
                  background: filter === f.value ? 'var(--primary)' : 'var(--bg-card)',
                  color: filter === f.value ? '#fff' : 'var(--text-secondary)',
                  border: filter === f.value ? 'none' : '1px solid var(--border)',
                  transition: 'all 0.15s',
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Class List */}
        {loading ? (
          <Card style={{ textAlign: 'center', padding: '48px' }}>
            <p style={{ color: 'var(--text-secondary)' }}>{t('common.loading')}</p>
          </Card>
        ) : classes.length === 0 ? (
          <Card style={{ textAlign: 'center', padding: '48px' }}>
            <BookOpen size={40} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
            <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>{t('teacher.noClasses')}</p>
            <Button onClick={() => setShowCreate(true)}>
              <Plus size={16} /> {t('teacher.createFirstClass')}
            </Button>
          </Card>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
            {classes.map(cls => (
              <Card
                key={cls.id}
                padding="20px"
                style={{ transition: 'border-color 0.15s', cursor: 'pointer' }}
                onClick={() => loadDetail(cls.id)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-md)', background: 'var(--blue-50)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <BookOpen size={20} color="var(--primary)" />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '1rem' }}>{cls.name}</div>
                      <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{t('teacher.classCode')} {cls.code}</div>
                    </div>
                  </div>
                  <div
                    style={{
                      padding: '4px 10px', borderRadius: '100px', fontSize: '0.75rem', fontWeight: 500,
                      background: cls.status === 'active' ? '#ecfdf5' : 'var(--slate-100)',
                      color: cls.status === 'active' ? 'var(--emerald-600)' : 'var(--text-muted)',
                    }}
                  >
                    {cls.status === 'active' ? t('teacher.activeStatus') : t('teacher.archivedStatus')}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '16px', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Users size={14} /> {t('teacher.studentsCount', { count: cls.student_count })}
                  </span>
                  {cls.school_year && <span>{t('teacher.schoolYear', { year: cls.school_year })}</span>}
                </div>
                <div style={{ display: 'flex', gap: '8px', marginTop: '16px', borderTop: '1px solid var(--border-light)', paddingTop: '12px' }}>
                  <button
                    onClick={(e) => { e.stopPropagation(); loadDetail(cls.id); }}
                    style={{ flex: 1, padding: '6px', borderRadius: 'var(--radius-sm)', background: 'var(--blue-50)', color: 'var(--primary)', fontSize: '0.8125rem', fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                  >
                    <Eye size={14} /> {t('common.detail')}
                  </button>
                  {cls.status === 'active' && (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleArchive(cls, 'archive'); }}
                      title={t('teacher.archiveClass')}
                      style={{ padding: '6px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--slate-100)', color: 'var(--text-secondary)', fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      <Archive size={14} />
                    </button>
                  )}
                  {cls.status === 'archived' && (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleArchive(cls, 'restore'); }}
                      title={t('teacher.restoreClass')}
                      style={{ padding: '6px 12px', borderRadius: 'var(--radius-sm)', background: '#ecfdf5', color: 'var(--emerald-600)', fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      <RotateCcw size={14} />
                    </button>
                  )}
                  <button
                    onClick={(e) => { e.stopPropagation(); handleArchive(cls, 'delete'); }}
                    title={t('teacher.deleteClass')}
                    style={{ padding: '6px 12px', borderRadius: 'var(--radius-sm)', background: '#fef2f2', color: 'var(--red-500)', fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Create Modal */}
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title={t('teacher.createClassModalTitle')} maxWidth="560px">
        <form onSubmit={handleCreate}>
          <Input label={t('teacher.classNameLabel')} placeholder={t('teacher.classNamePlaceholder')} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Input label={t('teacher.classCodeLabel')} placeholder={t('teacher.classCodePlaceholder')} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
            <Input label={t('teacher.schoolYearLabel')} placeholder={t('teacher.schoolYearPlaceholder')} value={form.school_year} onChange={(e) => setForm({ ...form, school_year: e.target.value })} />
          </div>
          <Input label={t('teacher.descriptionLabel')} placeholder={t('teacher.descriptionPlaceholder')} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '6px' }}>
              {t('teacher.studentListLabel')}
            </label>
            <textarea
              rows={6}
              placeholder={t('teacher.studentListPlaceholder')}
              value={studentsText}
              onChange={(e) => setStudentsText(e.target.value)}
              style={{
                width: '100%', padding: '12px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)',
                fontSize: '0.875rem', resize: 'vertical', fontFamily: 'var(--font-body)', outline: 'none',
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <Button variant="secondary" type="button" onClick={() => setShowCreate(false)}>{t('common.cancel')}</Button>
            <Button type="submit" loading={saving}>{t('common.create')}</Button>
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <Modal isOpen={!!showDetail} onClose={() => setShowDetail(null)} title={showDetail?.name || t('teacher.classDetailTitle')} maxWidth="640px">
        {showDetail && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
              <div><span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{t('teacher.classCodeColumn')}</span><div style={{ fontWeight: 600 }}>{showDetail.code}</div></div>
              <div><span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{t('teacher.schoolYearColumn')}</span><div style={{ fontWeight: 600 }}>{showDetail.school_year || '---'}</div></div>
            </div>
            {showDetail.description && (
              <div style={{ marginBottom: '20px' }}>
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{t('common.description')}</span>
                <div>{showDetail.description}</div>
              </div>
            )}
            <h4 style={{ fontWeight: 600, marginBottom: '12px' }}>{t('teacher.studentListTitle', { count: showDetail.students?.length || 0 })}</h4>
            {showDetail.students?.length > 0 ? (
              <div style={{ border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                  <thead>
                    <tr style={{ background: 'var(--slate-50)' }}>
                      <th style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600 }}>{t('teacher.sttColumn')}</th>
                      <th style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600 }}>{t('teacher.nameColumn')}</th>
                      <th style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600 }}>{t('teacher.studentCodeColumn')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {showDetail.students.map((s, i) => (
                      <tr key={s.id} style={{ borderTop: '1px solid var(--border-light)' }}>
                        <td style={{ padding: '10px 16px' }}>{i + 1}</td>
                        <td style={{ padding: '10px 16px' }}>{s.student_name}</td>
                        <td style={{ padding: '10px 16px', color: 'var(--text-muted)' }}>{s.student_code || '---'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{t('teacher.noStudents')}</p>
            )}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
