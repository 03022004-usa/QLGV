import { useState, useEffect } from 'react';
import { ClipboardList, Plus, Trash2, Edit3, Eye, Copy, UserCheck, ChevronLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import api from '../../services/api';
import toast from 'react-hot-toast';

const EMPTY_CRITERIA = { name: '', description: '', max_score: 10, levels: [{ level: 'Xuất sắc', description: '', score: 10 }, { level: 'Tốt', description: '', score: 7 }, { level: 'Đạt', description: '', score: 5 }, { level: 'Chưa đạt', description: '', score: 2 }] };

export default function RubricsPage() {
  const { t } = useTranslation();
  const [rubrics, setRubrics] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', class_id: '' });
  const [criteria, setCriteria] = useState([{ ...EMPTY_CRITERIA }]);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null);

  // Copy modal
  const [showCopy, setShowCopy] = useState(null);
  const [copyClassId, setCopyClassId] = useState('');

  // Assessment states
  const [assessMode, setAssessMode] = useState(null); // rubric being assessed
  const [assessStudents, setAssessStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [assessScores, setAssessScores] = useState({});
  const [teacherNote, setTeacherNote] = useState('');
  const [assessments, setAssessments] = useState([]);
  const [savingAssess, setSavingAssess] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [rubricRes, classRes] = await Promise.all([api.get('/rubrics'), api.get('/classes')]);
      setRubrics(rubricRes.data.rubrics || []);
      setClasses(classRes.data.classes || []);
    } catch {} finally { setLoading(false); }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name) return toast.error(t('validation.rubricNameRequired'));
    if (criteria.some(c => !c.name)) return toast.error(t('validation.criteriaNameRequired'));

    setSaving(true);
    try {
      if (editing) {
        await api.put(`/rubrics/${editing}`, { ...form, class_id: form.class_id || null, criteria });
        toast.success(t('toast.rubricUpdated'));
      } else {
        await api.post('/rubrics', { ...form, class_id: form.class_id || null, criteria });
        toast.success(t('toast.rubricCreated'));
      }
      closeModal();
      loadData();
    } catch (err) { toast.error(err.response?.data?.message || t('toast.rubricSaveError')); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm(t('teacher.confirmDeleteRubric'))) return;
    try {
      await api.delete(`/rubrics/${id}`);
      toast.success(t('toast.rubricDeleted'));
      loadData();
    } catch { toast.error(t('toast.deleteError')); }
  };

  const handleCopy = async () => {
    if (!showCopy) return;
    try {
      await api.post(`/rubrics/${showCopy.id}/copy`, { target_class_id: copyClassId || null });
      toast.success(t('toast.rubricCopied'));
      setShowCopy(null);
      setCopyClassId('');
      loadData();
    } catch (err) { toast.error(err.response?.data?.message || t('toast.operationError')); }
  };

  const openEdit = (rubric) => {
    setEditing(rubric.id);
    setForm({ name: rubric.name, description: rubric.description || '', class_id: rubric.class_id || '' });
    setCriteria(rubric.criteria?.length > 0 ? rubric.criteria.map(c => ({
      name: c.name, description: c.description || '', max_score: c.max_score,
      levels: c.levels || EMPTY_CRITERIA.levels,
    })) : [{ ...EMPTY_CRITERIA }]);
    setShowCreate(true);
  };

  const closeModal = () => {
    setShowCreate(false);
    setEditing(null);
    setForm({ name: '', description: '', class_id: '' });
    setCriteria([{ ...EMPTY_CRITERIA }]);
  };

  const addCriteria = () => setCriteria([...criteria, { ...EMPTY_CRITERIA }]);
  const removeCriteria = (i) => setCriteria(criteria.filter((_, idx) => idx !== i));

  const updateCriteria = (i, field, value) => {
    const next = [...criteria];
    next[i] = { ...next[i], [field]: value };
    setCriteria(next);
  };

  const updateLevel = (ci, li, field, value) => {
    const next = [...criteria];
    const levels = [...next[ci].levels];
    levels[li] = { ...levels[li], [field]: value };
    next[ci] = { ...next[ci], levels };
    setCriteria(next);
  };

  const addLevel = (ci) => {
    const next = [...criteria];
    next[ci] = { ...next[ci], levels: [...next[ci].levels, { level: '', description: '', score: 0 }] };
    setCriteria(next);
  };

  const removeLevel = (ci, li) => {
    const next = [...criteria];
    next[ci] = { ...next[ci], levels: next[ci].levels.filter((_, idx) => idx !== li) };
    setCriteria(next);
  };

  // --- Assessment functions ---
  const openAssessment = async (rubric) => {
    if (!rubric.class_id) {
      return toast.error(t('teacher.rubricNoClassError'));
    }
    try {
      const [classRes, assessRes] = await Promise.all([
        api.get(`/classes/${rubric.class_id}`),
        api.get(`/rubrics/${rubric.id}/assessments`),
      ]);
      setAssessMode(rubric);
      setAssessStudents(classRes.data.class?.students || []);
      setAssessments(assessRes.data.assessments || []);
      setSelectedStudent(null);
      setAssessScores({});
      setTeacherNote('');
    } catch { toast.error(t('toast.dataLoadError')); }
  };

  const selectStudent = (student) => {
    setSelectedStudent(student);
    // Load existing assessment if any
    const existing = assessments.find(a => a.student_id === student.id);
    if (existing) {
      setAssessScores(typeof existing.scores === 'string' ? JSON.parse(existing.scores) : (existing.scores || {}));
      setTeacherNote(existing.teacher_note || '');
    } else {
      setAssessScores({});
      setTeacherNote('');
    }
  };

  const setScore = (criteriaId, score, levelIndex) => {
    setAssessScores(prev => ({
      ...prev,
      [criteriaId]: { score, level_index: levelIndex },
    }));
  };

  const saveAssessment = async () => {
    if (!selectedStudent || !assessMode) return;
    setSavingAssess(true);
    try {
      const { data } = await api.post(`/rubrics/${assessMode.id}/assessments`, {
        student_id: selectedStudent.id,
        scores: assessScores,
        teacher_note: teacherNote,
      });
      toast.success(t('toast.assessmentSaved'));
      // Refresh assessments
      const assessRes = await api.get(`/rubrics/${assessMode.id}/assessments`);
      setAssessments(assessRes.data.assessments || []);
    } catch (err) { toast.error(err.response?.data?.message || t('toast.operationError')); }
    finally { setSavingAssess(false); }
  };

  const getTotalScore = () => {
    return Object.values(assessScores).reduce((sum, s) => sum + (s.score || 0), 0);
  };

  const getAutoSuggestions = () => {
    if (!assessMode?.criteria) return [];
    const suggestions = [];
    assessMode.criteria.forEach(c => {
      const s = assessScores[c.id];
      if (!s) return;
      const levels = typeof c.levels === 'string' ? JSON.parse(c.levels) : c.levels;
      if (!levels || levels.length === 0) return;
      const sorted = [...levels].sort((a, b) => b.score - a.score);
      const idx = sorted.findIndex(l => l.score <= s.score);
      if (idx > 0) {
        const higher = sorted[idx - 1];
        suggestions.push({ criteria: c.name, level: higher.level, desc: higher.description });
      }
    });
    return suggestions;
  };

  // --- Assessment mode UI ---
  if (assessMode) {
    return (
      <DashboardLayout>
        <div className="animate-fade-in">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <button onClick={() => setAssessMode(null)} style={{ background: 'none', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.875rem' }}>
              <ChevronLeft size={18} /> {t('common.back')}
            </button>
            <div>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{t('teacher.assessTitle')}: {assessMode.name}</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{t('teacher.assessSubtitle')}</p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '20px' }}>
            {/* Student list */}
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

            {/* Assessment form */}
            <div>
              {selectedStudent ? (
                <Card padding="24px">
                  <h3 style={{ fontWeight: 600, marginBottom: '20px', fontSize: '1.125rem' }}>
                    {t('teacher.assessFor')}: {selectedStudent.student_name}
                  </h3>

                  {/* Criteria scoring */}
                  {assessMode.criteria?.map(c => {
                    const levels = typeof c.levels === 'string' ? JSON.parse(c.levels) : c.levels;
                    const currentScore = assessScores[c.id];
                    return (
                      <div key={c.id} style={{ border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', marginBottom: '16px', overflow: 'hidden' }}>
                        <div style={{ background: 'var(--slate-50)', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontWeight: 600 }}>{c.name}</span>
                          <span style={{ fontSize: '0.875rem', color: 'var(--primary)', fontWeight: 600 }}>
                            {currentScore ? `${currentScore.score}/${c.max_score}` : `---/${c.max_score}`}
                          </span>
                        </div>
                        {c.description && <div style={{ padding: '8px 16px', fontSize: '0.8125rem', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-light)' }}>{c.description}</div>}
                        <div style={{ padding: '12px 16px' }}>
                          {levels?.map((l, li) => (
                            <button
                              key={li}
                              onClick={() => setScore(c.id, l.score, li)}
                              style={{
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%',
                                padding: '10px 14px', marginBottom: '6px', borderRadius: 'var(--radius-sm)',
                                background: currentScore?.level_index === li ? 'var(--blue-50)' : 'transparent',
                                border: currentScore?.level_index === li ? '2px solid var(--primary)' : '1px solid var(--border-light)',
                                textAlign: 'left', fontSize: '0.875rem', cursor: 'pointer', transition: 'all 0.15s',
                              }}
                            >
                              <div>
                                <div style={{ fontWeight: 600 }}>{l.level}</div>
                                {l.description && <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{l.description}</div>}
                              </div>
                              <span style={{ fontWeight: 700, color: currentScore?.level_index === li ? 'var(--primary)' : 'var(--text-muted)', fontSize: '1rem' }}>{l.score}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}

                  {/* Total score */}
                  <div style={{ background: 'var(--slate-50)', padding: '16px', borderRadius: 'var(--radius-md)', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 600 }}>{t('teacher.totalScore')}</span>
                    <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary)' }}>{getTotalScore()}</span>
                  </div>

                  {/* Auto suggestions */}
                  {getAutoSuggestions().length > 0 && (
                    <div style={{ marginBottom: '20px' }}>
                      <h4 style={{ fontWeight: 600, marginBottom: '8px', fontSize: '0.9375rem' }}>{t('teacher.autoSuggestions')}</h4>
                      <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 'var(--radius-md)', padding: '12px 16px' }}>
                        {getAutoSuggestions().map((s, i) => (
                          <div key={i} style={{ fontSize: '0.875rem', marginBottom: '6px', color: '#92400e' }}>
                            <strong>{s.criteria}:</strong> {t('teacher.suggestToReach')} "{s.level}" - {s.desc || t('teacher.needImprovement')}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Teacher note */}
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

                  <Button onClick={saveAssessment} loading={savingAssess} style={{ width: '100%' }}>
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
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '4px' }}>{t('teacher.rubricManagementTitle')}</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>{t('teacher.rubricManagementSubtitle')}</p>
          </div>
          <Button onClick={() => setShowCreate(true)}>
            <Plus size={18} /> {t('teacher.createRubricButton')}
          </Button>
        </div>

        {loading ? (
          <Card style={{ textAlign: 'center', padding: '48px' }}><p style={{ color: 'var(--text-secondary)' }}>{t('common.loading')}</p></Card>
        ) : rubrics.length === 0 ? (
          <Card style={{ textAlign: 'center', padding: '48px' }}>
            <ClipboardList size={40} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
            <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>{t('teacher.noRubrics')}</p>
            <Button onClick={() => setShowCreate(true)}><Plus size={16} /> {t('teacher.createFirstRubric')}</Button>
          </Card>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
            {rubrics.map(rubric => (
              <Card key={rubric.id} padding="20px" style={{ transition: 'border-color 0.15s' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '1rem', marginBottom: '4px' }}>{rubric.name}</div>
                    {rubric.class && (
                      <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{t('teacher.classLabel2', { className: rubric.class.name })}</div>
                    )}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--primary)', background: 'var(--blue-50)', padding: '2px 8px', borderRadius: '100px' }}>
                    {t('teacher.criteriaCount', { count: rubric.criteria?.length || 0 })}
                  </div>
                </div>
                {rubric.description && (
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '12px', lineHeight: 1.5 }}>
                    {rubric.description}
                  </p>
                )}
                <div style={{ display: 'flex', gap: '8px', borderTop: '1px solid var(--border-light)', paddingTop: '12px' }}>
                  <button
                    onClick={() => setShowDetail(rubric)}
                    title={t('common.view')}
                    style={{ flex: 1, padding: '6px', borderRadius: 'var(--radius-sm)', background: 'var(--blue-50)', color: 'var(--primary)', fontSize: '0.8125rem', fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                  >
                    <Eye size={14} /> {t('common.view')}
                  </button>
                  {rubric.class_id && (
                    <button
                      onClick={() => openAssessment(rubric)}
                      title={t('teacher.assess')}
                      style={{ padding: '6px 12px', borderRadius: 'var(--radius-sm)', background: '#ecfdf5', color: 'var(--emerald-600)', fontSize: '0.8125rem', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      <UserCheck size={14} /> {t('teacher.assess')}
                    </button>
                  )}
                  <button
                    onClick={() => setShowCopy(rubric)}
                    title={t('teacher.copyRubric')}
                    style={{ padding: '6px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--slate-100)', color: 'var(--text-secondary)', fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    <Copy size={14} />
                  </button>
                  <button
                    onClick={() => openEdit(rubric)}
                    style={{ padding: '6px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--slate-100)', color: 'var(--text-secondary)', fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(rubric.id)}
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

      {/* Create/Edit Modal */}
      <Modal isOpen={showCreate} onClose={closeModal} title={editing ? t('teacher.editRubricModalTitle') : t('teacher.createRubricModalTitle')} maxWidth="700px">
        <form onSubmit={handleSave}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '6px' }}>{t('teacher.rubricNameLabel')}</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t('teacher.rubricNamePlaceholder')} style={{ width: '100%', padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: '0.9375rem', outline: 'none' }} />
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
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} placeholder={t('teacher.rubricDescPlaceholder')} style={{ width: '100%', padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', resize: 'vertical', fontFamily: 'var(--font-body)', outline: 'none' }} />
          </div>

          {/* Criteria */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h4 style={{ fontWeight: 600 }}>{t('teacher.assessmentCriteria')}</h4>
              <Button type="button" variant="ghost" size="sm" onClick={addCriteria}><Plus size={14} /> {t('teacher.addCriteria')}</Button>
            </div>

            {criteria.map((c, ci) => (
              <div key={ci} style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '16px', marginBottom: '12px', background: 'var(--slate-50)' }}>
                <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
                  <input
                    value={c.name} onChange={(e) => updateCriteria(ci, 'name', e.target.value)}
                    placeholder={t('teacher.criteriaNamePlaceholder')} style={{ flex: 1, padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', outline: 'none' }}
                  />
                  <input
                    type="number" value={c.max_score} onChange={(e) => updateCriteria(ci, 'max_score', parseFloat(e.target.value) || 0)}
                    placeholder={t('teacher.maxScorePlaceholder')} style={{ width: '100px', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', outline: 'none' }}
                  />
                  {criteria.length > 1 && (
                    <button type="button" onClick={() => removeCriteria(ci)} style={{ padding: '8px', color: 'var(--red-500)', background: 'none' }}>
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
                <input
                  value={c.description} onChange={(e) => updateCriteria(ci, 'description', e.target.value)}
                  placeholder={t('teacher.criteriaDescPlaceholder')} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.8125rem', outline: 'none', marginBottom: '10px' }}
                />

                {/* Levels */}
                <div style={{ fontSize: '0.8125rem', fontWeight: 500, marginBottom: '8px', color: 'var(--text-secondary)' }}>{t('teacher.assessmentLevels')}</div>
                {c.levels.map((l, li) => (
                  <div key={li} style={{ display: 'flex', gap: '8px', marginBottom: '6px' }}>
                    <input value={l.level} onChange={(e) => updateLevel(ci, li, 'level', e.target.value)} placeholder={t('teacher.levelPlaceholder')} style={{ width: '100px', padding: '6px 10px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.8125rem', outline: 'none' }} />
                    <input value={l.description} onChange={(e) => updateLevel(ci, li, 'description', e.target.value)} placeholder={t('teacher.levelDescPlaceholder')} style={{ flex: 1, padding: '6px 10px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.8125rem', outline: 'none' }} />
                    <input type="number" value={l.score} onChange={(e) => updateLevel(ci, li, 'score', parseFloat(e.target.value) || 0)} style={{ width: '70px', padding: '6px 10px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.8125rem', outline: 'none' }} />
                    {c.levels.length > 1 && (
                      <button type="button" onClick={() => removeLevel(ci, li)} style={{ color: 'var(--red-500)', background: 'none', padding: '4px' }}>
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
                <button type="button" onClick={() => addLevel(ci)} style={{ background: 'none', color: 'var(--primary)', fontSize: '0.8125rem', fontWeight: 500, padding: '4px 0', marginTop: '4px' }}>
                  {t('teacher.addLevel')}
                </button>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <Button variant="secondary" type="button" onClick={closeModal}>{t('common.cancel')}</Button>
            <Button type="submit" loading={saving}>{editing ? t('common.update') : t('teacher.createRubricButton')}</Button>
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <Modal isOpen={!!showDetail} onClose={() => setShowDetail(null)} title={showDetail?.name || t('teacher.rubricDetailTitle')} maxWidth="700px">
        {showDetail && (
          <div>
            {showDetail.description && <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>{showDetail.description}</p>}
            {showDetail.criteria?.map((c, ci) => (
              <div key={ci} style={{ border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', overflow: 'hidden', marginBottom: '12px' }}>
                <div style={{ background: 'var(--slate-50)', padding: '12px 16px', display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 600 }}>{c.name}</span>
                  <span style={{ fontSize: '0.8125rem', color: 'var(--primary)' }}>{t('teacher.maxScoreLabel', { score: c.max_score })}</span>
                </div>
                {c.description && <div style={{ padding: '8px 16px', fontSize: '0.875rem', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-light)' }}>{c.description}</div>}
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                  <thead>
                    <tr style={{ background: 'var(--slate-50)' }}>
                      <th style={{ padding: '8px 16px', textAlign: 'left', fontWeight: 600, width: '100px' }}>{t('teacher.levelColumn')}</th>
                      <th style={{ padding: '8px 16px', textAlign: 'left', fontWeight: 600 }}>{t('teacher.descriptionColumn')}</th>
                      <th style={{ padding: '8px 16px', textAlign: 'right', fontWeight: 600, width: '70px' }}>{t('teacher.scoreColumnLabel')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(typeof c.levels === 'string' ? JSON.parse(c.levels) : c.levels)?.map((l, li) => (
                      <tr key={li} style={{ borderTop: '1px solid var(--border-light)' }}>
                        <td style={{ padding: '8px 16px', fontWeight: 500 }}>{l.level}</td>
                        <td style={{ padding: '8px 16px', color: 'var(--text-secondary)' }}>{l.description || '---'}</td>
                        <td style={{ padding: '8px 16px', textAlign: 'right', fontWeight: 600 }}>{l.score}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Copy Modal */}
      <Modal isOpen={!!showCopy} onClose={() => { setShowCopy(null); setCopyClassId(''); }} title={t('teacher.copyRubricTitle')} maxWidth="400px">
        <div style={{ marginBottom: '16px' }}>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
            {t('teacher.copyRubricDesc', { name: showCopy?.name })}
          </p>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '6px' }}>{t('teacher.targetClass')}</label>
          <select value={copyClassId} onChange={(e) => setCopyClassId(e.target.value)} style={{ width: '100%', padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: '0.9375rem', outline: 'none', background: 'var(--bg-card)' }}>
            <option value="">{t('teacher.noClassOption')}</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <Button variant="secondary" onClick={() => { setShowCopy(null); setCopyClassId(''); }}>{t('common.cancel')}</Button>
          <Button onClick={handleCopy}>{t('teacher.copyButton')}</Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
