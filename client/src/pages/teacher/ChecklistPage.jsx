import { useState, useEffect } from 'react';
import { CheckSquare, Plus, Trash2, Edit3, Eye, UserCheck, ChevronLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function ChecklistPage() {
  const { t } = useTranslation();
  const [checklists, setChecklists] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', class_id: '' });
  const [items, setItems] = useState([{ name: '', description: '' }]);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null);

  // Assessment
  const [assessMode, setAssessMode] = useState(null);
  const [assessStudents, setAssessStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [checks, setChecks] = useState({});
  const [teacherNote, setTeacherNote] = useState('');
  const [assessments, setAssessments] = useState([]);
  const [savingAssess, setSavingAssess] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [clRes, classRes] = await Promise.all([api.get('/checklists'), api.get('/classes')]);
      setChecklists(clRes.data.checklists || []);
      setClasses(classRes.data.classes || []);
    } catch {} finally { setLoading(false); }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name) return toast.error(t('validation.checklistNameRequired'));
    if (items.some(i => !i.name)) return toast.error(t('validation.itemNameRequired'));

    setSaving(true);
    try {
      if (editing) {
        await api.put(`/checklists/${editing}`, { ...form, class_id: form.class_id || null, items });
        toast.success(t('toast.checklistUpdated'));
      } else {
        await api.post('/checklists', { ...form, class_id: form.class_id || null, items });
        toast.success(t('toast.checklistCreated'));
      }
      closeModal();
      loadData();
    } catch (err) { toast.error(err.response?.data?.message || t('toast.operationError')); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm(t('teacher.confirmDeleteChecklist'))) return;
    try {
      await api.delete(`/checklists/${id}`);
      toast.success(t('toast.checklistDeleted'));
      loadData();
    } catch { toast.error(t('toast.deleteError')); }
  };

  const openEdit = (cl) => {
    setEditing(cl.id);
    setForm({ name: cl.name, description: cl.description || '', class_id: cl.class_id || '' });
    setItems(cl.items?.length > 0 ? cl.items.map(i => ({ name: i.name, description: i.description || '' })) : [{ name: '', description: '' }]);
    setShowCreate(true);
  };

  const closeModal = () => {
    setShowCreate(false);
    setEditing(null);
    setForm({ name: '', description: '', class_id: '' });
    setItems([{ name: '', description: '' }]);
  };

  const addItem = () => setItems([...items, { name: '', description: '' }]);
  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i, field, value) => {
    const next = [...items];
    next[i] = { ...next[i], [field]: value };
    setItems(next);
  };

  // Assessment
  const openAssessment = async (cl) => {
    if (!cl.class_id) return toast.error(t('teacher.checklistNoClassError'));
    try {
      const [classRes, assessRes] = await Promise.all([
        api.get(`/classes/${cl.class_id}`),
        api.get(`/checklists/${cl.id}/assessments`),
      ]);
      setAssessMode(cl);
      setAssessStudents(classRes.data.class?.students || []);
      setAssessments(assessRes.data.assessments || []);
      setSelectedStudent(null);
      setChecks({});
      setTeacherNote('');
    } catch { toast.error(t('toast.dataLoadError')); }
  };

  const selectStudent = (student) => {
    setSelectedStudent(student);
    const existing = assessments.find(a => a.student_id === student.id);
    if (existing) {
      setChecks(typeof existing.checks === 'string' ? JSON.parse(existing.checks) : (existing.checks || {}));
      setTeacherNote(existing.teacher_note || '');
    } else {
      setChecks({});
      setTeacherNote('');
    }
  };

  const toggleCheck = (itemId) => {
    setChecks(prev => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  const saveChecklistAssessment = async () => {
    if (!selectedStudent || !assessMode) return;
    setSavingAssess(true);
    try {
      await api.post(`/checklists/${assessMode.id}/assessments`, {
        student_id: selectedStudent.id,
        checks,
        teacher_note: teacherNote,
      });
      toast.success(t('toast.assessmentSaved'));
      const assessRes = await api.get(`/checklists/${assessMode.id}/assessments`);
      setAssessments(assessRes.data.assessments || []);
    } catch (err) { toast.error(err.response?.data?.message || t('toast.operationError')); }
    finally { setSavingAssess(false); }
  };

  const getCheckedCount = () => Object.values(checks).filter(Boolean).length;

  // Assessment mode
  if (assessMode) {
    return (
      <DashboardLayout>
        <div className="animate-fade-in">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <button onClick={() => setAssessMode(null)} style={{ background: 'none', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.875rem' }}>
              <ChevronLeft size={18} /> {t('common.back')}
            </button>
            <div>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{t('teacher.checklistAssessTitle')}: {assessMode.name}</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{t('teacher.checklistAssessSubtitle')}</p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '20px' }}>
            <Card padding="16px">
              <h3 style={{ fontWeight: 600, marginBottom: '12px', fontSize: '0.9375rem' }}>{t('teacher.studentListTitle', { count: assessStudents.length })}</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '500px', overflowY: 'auto' }}>
                {assessStudents.map(s => {
                  const hasAssessment = assessments.some(a => a.student_id === s.id);
                  return (
                    <button
                      key={s.id}
                      onClick={() => selectStudent(s)}
                      style={{
                        padding: '10px 12px', borderRadius: 'var(--radius-sm)', textAlign: 'left', fontSize: '0.875rem',
                        background: selectedStudent?.id === s.id ? 'var(--primary)' : 'transparent',
                        color: selectedStudent?.id === s.id ? '#fff' : 'var(--text-primary)',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      }}
                    >
                      <span>{s.student_name}</span>
                      {hasAssessment && <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: selectedStudent?.id === s.id ? '#fff' : 'var(--emerald-500)' }} />}
                    </button>
                  );
                })}
              </div>
            </Card>

            <div>
              {selectedStudent ? (
                <Card padding="24px">
                  <h3 style={{ fontWeight: 600, marginBottom: '20px', fontSize: '1.125rem' }}>
                    {t('teacher.assessFor')}: {selectedStudent.student_name}
                  </h3>

                  {/* Checklist items */}
                  {assessMode.items?.map(item => (
                    <label
                      key={item.id}
                      style={{
                        display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '14px 16px', marginBottom: '8px',
                        border: `1px solid ${checks[item.id] ? 'var(--emerald-500)' : 'var(--border-light)'}`,
                        borderRadius: 'var(--radius-md)', cursor: 'pointer', transition: 'all 0.15s',
                        background: checks[item.id] ? '#ecfdf5' : 'transparent',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={!!checks[item.id]}
                        onChange={() => toggleCheck(item.id)}
                        style={{ width: '20px', height: '20px', marginTop: '2px', accentColor: 'var(--emerald-500)', cursor: 'pointer' }}
                      />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9375rem', textDecoration: checks[item.id] ? 'line-through' : 'none', color: checks[item.id] ? 'var(--emerald-600)' : 'var(--text-primary)' }}>{item.name}</div>
                        {item.description && <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{item.description}</div>}
                      </div>
                    </label>
                  ))}

                  {/* Progress */}
                  <div style={{ background: 'var(--slate-50)', padding: '16px', borderRadius: 'var(--radius-md)', marginTop: '16px', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{t('teacher.progress')}</span>
                      <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{getCheckedCount()}/{assessMode.items?.length || 0}</span>
                    </div>
                    <div style={{ height: '8px', background: 'var(--border-light)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: `${assessMode.items?.length ? (getCheckedCount() / assessMode.items.length) * 100 : 0}%`,
                        background: 'var(--emerald-500)',
                        borderRadius: '4px',
                        transition: 'width 0.3s',
                      }} />
                    </div>
                  </div>

                  <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '6px' }}>{t('teacher.teacherNote')}</label>
                    <textarea
                      value={teacherNote}
                      onChange={(e) => setTeacherNote(e.target.value)}
                      rows={3}
                      placeholder={t('teacher.teacherNotePlaceholder')}
                      style={{ width: '100%', padding: '12px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', resize: 'vertical', fontFamily: 'var(--font-body)', outline: 'none' }}
                    />
                  </div>

                  <Button onClick={saveChecklistAssessment} loading={savingAssess} style={{ width: '100%' }}>
                    {t('teacher.saveAssessment')}
                  </Button>
                </Card>
              ) : (
                <Card style={{ textAlign: 'center', padding: '64px' }}>
                  <UserCheck size={40} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
                  <p style={{ color: 'var(--text-secondary)' }}>{t('teacher.selectStudentPrompt')}</p>
                </Card>
              )}
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '4px' }}>{t('teacher.checklistManagementTitle')}</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>{t('teacher.checklistManagementSubtitle')}</p>
          </div>
          <Button onClick={() => setShowCreate(true)}>
            <Plus size={18} /> {t('teacher.createChecklistButton')}
          </Button>
        </div>

        {loading ? (
          <Card style={{ textAlign: 'center', padding: '48px' }}><p style={{ color: 'var(--text-secondary)' }}>{t('common.loading')}</p></Card>
        ) : checklists.length === 0 ? (
          <Card style={{ textAlign: 'center', padding: '48px' }}>
            <CheckSquare size={40} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
            <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>{t('teacher.noChecklists')}</p>
            <Button onClick={() => setShowCreate(true)}><Plus size={16} /> {t('teacher.createFirstChecklist')}</Button>
          </Card>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
            {checklists.map(cl => (
              <Card key={cl.id} padding="20px" style={{ transition: 'border-color 0.15s' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '1rem', marginBottom: '4px' }}>{cl.name}</div>
                    {cl.class && <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{t('teacher.classLabel2', { className: cl.class.name })}</div>}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--emerald-600)', background: '#ecfdf5', padding: '2px 8px', borderRadius: '100px' }}>
                    {t('teacher.itemCount', { count: cl.items?.length || 0 })}
                  </div>
                </div>
                {cl.description && <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '12px', lineHeight: 1.5 }}>{cl.description}</p>}
                <div style={{ display: 'flex', gap: '8px', borderTop: '1px solid var(--border-light)', paddingTop: '12px' }}>
                  <button
                    onClick={() => setShowDetail(cl)}
                    style={{ flex: 1, padding: '6px', borderRadius: 'var(--radius-sm)', background: 'var(--blue-50)', color: 'var(--primary)', fontSize: '0.8125rem', fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                  >
                    <Eye size={14} /> {t('common.view')}
                  </button>
                  {cl.class_id && (
                    <button
                      onClick={() => openAssessment(cl)}
                      style={{ padding: '6px 12px', borderRadius: 'var(--radius-sm)', background: '#ecfdf5', color: 'var(--emerald-600)', fontSize: '0.8125rem', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      <UserCheck size={14} /> {t('teacher.assess')}
                    </button>
                  )}
                  <button onClick={() => openEdit(cl)} style={{ padding: '6px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--slate-100)', color: 'var(--text-secondary)', fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Edit3 size={14} />
                  </button>
                  <button onClick={() => handleDelete(cl.id)} style={{ padding: '6px 12px', borderRadius: 'var(--radius-sm)', background: '#fef2f2', color: 'var(--red-500)', fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      <Modal isOpen={showCreate} onClose={closeModal} title={editing ? t('teacher.editChecklistTitle') : t('teacher.createChecklistTitle')} maxWidth="600px">
        <form onSubmit={handleSave}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '6px' }}>{t('teacher.checklistNameLabel')}</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t('teacher.checklistNamePlaceholder')} style={{ width: '100%', padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: '0.9375rem', outline: 'none' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '6px' }}>{t('teacher.classOptionalLabel')}</label>
              <select value={form.class_id} onChange={(e) => setForm({ ...form, class_id: e.target.value })} style={{ width: '100%', padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: '0.9375rem', outline: 'none', background: 'var(--bg-card)' }}>
                <option value="">{t('teacher.noClassOption')}</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '6px' }}>{t('common.description')}</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} placeholder={t('teacher.checklistDescPlaceholder')} style={{ width: '100%', padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', resize: 'vertical', fontFamily: 'var(--font-body)', outline: 'none' }} />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h4 style={{ fontWeight: 600 }}>{t('teacher.checklistItems')}</h4>
              <Button type="button" variant="ghost" size="sm" onClick={addItem}><Plus size={14} /> {t('teacher.addItem')}</Button>
            </div>

            {items.map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: '8px', marginBottom: '8px', alignItems: 'center' }}>
                <CheckSquare size={18} color="var(--text-muted)" />
                <input
                  value={item.name} onChange={(e) => updateItem(i, 'name', e.target.value)}
                  placeholder={t('teacher.itemNamePlaceholder')}
                  style={{ flex: 1, padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', outline: 'none' }}
                />
                <input
                  value={item.description} onChange={(e) => updateItem(i, 'description', e.target.value)}
                  placeholder={t('teacher.itemDescPlaceholder')}
                  style={{ flex: 1, padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.8125rem', outline: 'none' }}
                />
                {items.length > 1 && (
                  <button type="button" onClick={() => removeItem(i)} style={{ padding: '4px', color: 'var(--red-500)', background: 'none' }}>
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <Button variant="secondary" type="button" onClick={closeModal}>{t('common.cancel')}</Button>
            <Button type="submit" loading={saving}>{editing ? t('common.update') : t('teacher.createChecklistButton')}</Button>
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <Modal isOpen={!!showDetail} onClose={() => setShowDetail(null)} title={showDetail?.name || t('teacher.checklistDetailTitle')} maxWidth="500px">
        {showDetail && (
          <div>
            {showDetail.description && <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>{showDetail.description}</p>}
            {showDetail.items?.map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '12px 16px', borderBottom: '1px solid var(--border-light)' }}>
                <CheckSquare size={18} color="var(--text-muted)" style={{ marginTop: '2px' }} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9375rem' }}>{item.name}</div>
                  {item.description && <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{item.description}</div>}
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
