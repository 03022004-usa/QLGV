import { useState, useEffect } from 'react';
import { Upload, BarChart3, FileSpreadsheet, Trash2, Eye, Download, HelpCircle, Plus, X } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import api from '../../services/api';
import toast from 'react-hot-toast';

const COLORS = ['#1d4ed8', '#10b981', '#f59e0b', '#f97316', '#ef4444'];
const ANSWER_COLORS = { A: '#3b82f6', B: '#10b981', C: '#f59e0b', D: '#ef4444' };

export default function GradesPage() {
  const { t } = useTranslation();
  const TYPE_LABELS = { '15min': t('teacher.type15min'), '1period': t('teacher.type1period'), midterm: t('teacher.typeMidterm'), final: t('teacher.typeFinal'), other: t('teacher.typeOther') };
  const [classes, setClasses] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [selectedClasses, setSelectedClasses] = useState([]);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadForm, setUploadForm] = useState({ class_id: '', name: '', type: 'other', max_score: '10' });
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [showSheet, setShowSheet] = useState(null);

  // Question analysis states
  const [showQuestionModal, setShowQuestionModal] = useState(null);
  const [questionForm, setQuestionForm] = useState([]);
  const [questionAnalysis, setQuestionAnalysis] = useState(null);
  const [savingQuestions, setSavingQuestions] = useState(false);

  useEffect(() => { loadClasses(); }, []);

  const loadClasses = async () => {
    try {
      const { data } = await api.get('/classes');
      setClasses(data.classes || []);
    } catch {}
  };

  const loadAnalytics = async () => {
    if (selectedClasses.length === 0) { setAnalytics([]); return; }
    try {
      const { data } = await api.get('/grades/analytics', { params: { class_ids: selectedClasses.join(',') } });
      setAnalytics(data.analytics || []);
    } catch { toast.error(t('toast.dataLoadError')); }
  };

  useEffect(() => { loadAnalytics(); }, [selectedClasses]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !uploadForm.class_id || !uploadForm.name) {
      return toast.error(t('validation.fillAllFields'));
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    Object.entries(uploadForm).forEach(([k, v]) => formData.append(k, v));

    try {
      const { data } = await api.post('/grades/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success(data.message);
      setShowUpload(false);
      setFile(null);
      setUploadForm({ class_id: '', name: '', type: 'other', max_score: '10' });
      loadAnalytics();
    } catch (err) {
      toast.error(err.response?.data?.message || t('toast.uploadError'));
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (sheetId) => {
    if (!confirm(t('teacher.confirmDeleteGradeSheet'))) return;
    try {
      await api.delete(`/grades/${sheetId}`);
      toast.success(t('toast.gradeSheetDeleted'));
      loadAnalytics();
    } catch { toast.error(t('toast.deleteError')); }
  };

  const loadSheet = async (id) => {
    try {
      const { data } = await api.get(`/grades/${id}`);
      setShowSheet(data.sheet);
    } catch { toast.error(t('toast.gradeSheetLoadError')); }
  };

  const toggleClass = (id) => {
    setSelectedClasses(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  // --- Question Analysis ---
  const openQuestionAnalysis = async (sheetId) => {
    try {
      const { data } = await api.get(`/grades/${sheetId}/questions`);
      if (data.analysis && data.analysis.length > 0) {
        setQuestionAnalysis(data);
        setShowQuestionModal(sheetId);
      } else {
        // No data yet, show input form
        setQuestionForm([{ question_number: 1, correct_answer: 'A', answers: { A: 0, B: 0, C: 0, D: 0 } }]);
        setQuestionAnalysis(null);
        setShowQuestionModal(sheetId);
      }
    } catch {
      setQuestionForm([{ question_number: 1, correct_answer: 'A', answers: { A: 0, B: 0, C: 0, D: 0 } }]);
      setQuestionAnalysis(null);
      setShowQuestionModal(sheetId);
    }
  };

  const addQuestion = () => {
    setQuestionForm(prev => [...prev, {
      question_number: prev.length + 1,
      correct_answer: 'A',
      answers: { A: 0, B: 0, C: 0, D: 0 },
    }]);
  };

  const removeQuestion = (idx) => {
    setQuestionForm(prev => prev.filter((_, i) => i !== idx).map((q, i) => ({ ...q, question_number: i + 1 })));
  };

  const updateQuestion = (idx, field, value) => {
    setQuestionForm(prev => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: value };
      return next;
    });
  };

  const updateAnswer = (idx, key, value) => {
    setQuestionForm(prev => {
      const next = [...prev];
      next[idx] = { ...next[idx], answers: { ...next[idx].answers, [key]: parseInt(value) || 0 } };
      return next;
    });
  };

  const saveQuestions = async () => {
    setSavingQuestions(true);
    try {
      await api.post(`/grades/${showQuestionModal}/questions`, { questions: questionForm });
      toast.success(t('toast.questionsSaved'));
      // Reload analysis
      const { data } = await api.get(`/grades/${showQuestionModal}/questions`);
      setQuestionAnalysis(data);
    } catch (err) { toast.error(err.response?.data?.message || t('toast.operationError')); }
    finally { setSavingQuestions(false); }
  };

  const getSuggestionColor = (suggestion) => {
    if (suggestion.includes('phù hợp')) return '#059669';
    if (suggestion.includes('dễ') || suggestion.includes('cao')) return '#d97706';
    return '#dc2626';
  };

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '4px' }}>{t('teacher.gradeAnalysisTitle')}</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>{t('teacher.gradeAnalysisSubtitle')}</p>
          </div>
          <Button onClick={() => setShowUpload(true)}>
            <Upload size={18} /> {t('teacher.uploadGrades')}
          </Button>
        </div>

        {/* Class selector */}
        <Card style={{ marginBottom: '20px' }} padding="16px 20px">
          <div style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '10px' }}>{t('teacher.selectClassToView')}</div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {classes.map(cls => (
              <button
                key={cls.id}
                onClick={() => toggleClass(cls.id)}
                style={{
                  padding: '6px 14px', borderRadius: '100px', fontSize: '0.8125rem', fontWeight: 500,
                  background: selectedClasses.includes(cls.id) ? 'var(--primary)' : 'var(--bg-card)',
                  color: selectedClasses.includes(cls.id) ? '#fff' : 'var(--text-secondary)',
                  border: selectedClasses.includes(cls.id) ? 'none' : '1px solid var(--border)',
                  transition: 'all 0.15s', cursor: 'pointer',
                }}
              >
                {cls.name}
              </button>
            ))}
          </div>
        </Card>

        {/* Analytics */}
        {analytics.length > 0 ? analytics.map(cls => (
          <div key={cls.id} style={{ marginBottom: '32px' }}>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '16px' }}>{cls.name} ({cls.code})</h2>

            {cls.sheets.length === 0 ? (
              <Card style={{ textAlign: 'center', padding: '32px' }}>
                <p style={{ color: 'var(--text-muted)' }}>{t('teacher.noGradeSheets')}</p>
              </Card>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {cls.sheets.map(sheet => (
                  <Card key={sheet.id} padding="20px">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <div>
                        <div style={{ fontWeight: 600 }}>{sheet.name}</div>
                        <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                          {TYPE_LABELS[sheet.type] || sheet.type} | {sheet.total_students} {t('teacher.students')} | TB: {sheet.avg}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => openQuestionAnalysis(sheet.id)}
                          title={t('teacher.questionAnalysis')}
                          style={{ padding: '6px', borderRadius: 'var(--radius-sm)', background: '#fef3c7', color: '#d97706' }}
                        >
                          <HelpCircle size={16} />
                        </button>
                        <button onClick={() => loadSheet(sheet.id)} style={{ padding: '6px', borderRadius: 'var(--radius-sm)', background: 'var(--blue-50)', color: 'var(--primary)' }}>
                          <Eye size={16} />
                        </button>
                        <button onClick={() => handleDelete(sheet.id)} style={{ padding: '6px', borderRadius: 'var(--radius-sm)', background: '#fef2f2', color: 'var(--red-500)' }}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                      {/* Distribution bar chart */}
                      <div style={{ height: '240px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={[
                            { name: t('teacher.excellentLabel'), value: sheet.distribution.excellent },
                            { name: t('teacher.goodLabel'), value: sheet.distribution.good },
                            { name: t('teacher.averageLabel'), value: sheet.distribution.average },
                            { name: t('teacher.belowAverageLabel'), value: sheet.distribution.belowAvg },
                            { name: t('teacher.weakLabel'), value: sheet.distribution.weak },
                          ]}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
                            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                            <YAxis tick={{ fontSize: 12 }} />
                            <Tooltip />
                            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                              {COLORS.map((c, i) => <Cell key={i} fill={c} />)}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>

                      {/* Pie chart */}
                      <div style={{ height: '240px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={[
                                { name: t('teacher.excellentLabel'), value: sheet.distribution.excellent },
                                { name: t('teacher.goodLabel'), value: sheet.distribution.good },
                                { name: t('teacher.averageLabel'), value: sheet.distribution.average },
                                { name: t('teacher.belowAverageLabel'), value: sheet.distribution.belowAvg },
                                { name: t('teacher.weakLabel'), value: sheet.distribution.weak },
                              ]}
                              cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value"
                              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            >
                              {COLORS.map((c, i) => <Cell key={i} fill={c} />)}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Summary stats */}
                    <div style={{ display: 'flex', gap: '24px', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--border-light)', fontSize: '0.8125rem' }}>
                      <span>{t('teacher.highestScore')} <strong>{sheet.max}</strong></span>
                      <span>{t('teacher.lowestScore')} <strong>{sheet.min}</strong></span>
                      <span>{t('teacher.averageScore')} <strong>{sheet.avg}</strong></span>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )) : (
          <Card style={{ textAlign: 'center', padding: '48px' }}>
            <BarChart3 size={40} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
            <p style={{ color: 'var(--text-secondary)' }}>
              {selectedClasses.length === 0 ? t('teacher.selectClassPrompt') : t('teacher.noDataYet')}
            </p>
          </Card>
        )}
      </div>

      {/* Upload Modal */}
      <Modal isOpen={showUpload} onClose={() => setShowUpload(false)} title={t('teacher.uploadGradeSheetTitle')} maxWidth="500px">
        <form onSubmit={handleUpload}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '6px' }}>{t('teacher.classLabel')}</label>
            <select
              value={uploadForm.class_id}
              onChange={(e) => setUploadForm({ ...uploadForm, class_id: e.target.value })}
              style={{ width: '100%', padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: '0.9375rem', outline: 'none', background: 'var(--bg-card)' }}
            >
              <option value="">{t('teacher.selectClass')}</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '6px' }}>{t('teacher.gradeSheetNameLabel')}</label>
              <input value={uploadForm.name} onChange={(e) => setUploadForm({ ...uploadForm, name: e.target.value })} placeholder={t('teacher.gradeSheetNamePlaceholder')} style={{ width: '100%', padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: '0.9375rem', outline: 'none' }} />
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '6px' }}>{t('teacher.typeLabel')}</label>
              <select value={uploadForm.type} onChange={(e) => setUploadForm({ ...uploadForm, type: e.target.value })} style={{ width: '100%', padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: '0.9375rem', outline: 'none', background: 'var(--bg-card)' }}>
                <option value="15min">{t('teacher.type15min')}</option>
                <option value="1period">{t('teacher.type1period')}</option>
                <option value="midterm">{t('teacher.typeMidterm')}</option>
                <option value="final">{t('teacher.typeFinal')}</option>
                <option value="other">{t('teacher.typeOther')}</option>
              </select>
            </div>
          </div>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '6px' }}>{t('teacher.excelFileLabel')}</label>
            <div
              style={{
                border: '2px dashed var(--border)', borderRadius: 'var(--radius-md)', padding: '24px', textAlign: 'center', cursor: 'pointer',
                background: file ? 'var(--blue-50)' : 'transparent',
              }}
              onClick={() => document.getElementById('grade-file').click()}
            >
              <input id="grade-file" type="file" accept=".xlsx,.xls" hidden onChange={(e) => setFile(e.target.files[0])} />
              <FileSpreadsheet size={24} color="var(--primary)" style={{ margin: '0 auto 8px' }} />
              <p style={{ fontSize: '0.875rem', color: file ? 'var(--primary)' : 'var(--text-secondary)' }}>
                {file ? file.name : t('teacher.selectFilePrompt')}
              </p>
            </div>
          </div>
          <div style={{ marginBottom: '16px' }}>
            <button
              type="button"
              disabled={!uploadForm.class_id}
              onClick={async () => {
                try {
                  const res = await api.get(`/grades/template/${uploadForm.class_id}`, { responseType: 'blob' });
                  const url = window.URL.createObjectURL(new Blob([res.data]));
                  const a = document.createElement('a'); a.href = url;
                  a.download = `Mau_Diem.xlsx`; a.click();
                  window.URL.revokeObjectURL(url);
                } catch { toast.error(t('toast.downloadError')); }
              }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8125rem', color: uploadForm.class_id ? 'var(--primary)' : 'var(--text-muted)', background: 'var(--blue-50)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', cursor: uploadForm.class_id ? 'pointer' : 'default', fontWeight: 500, padding: '8px 14px', width: '100%', justifyContent: 'center' }}
            >
              <Download size={16} /> {t('teacher.downloadTemplate')}
            </button>
          </div>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <Button variant="secondary" type="button" onClick={() => setShowUpload(false)}>{t('common.cancel')}</Button>
            <Button type="submit" loading={uploading}>{t('common.upload')}</Button>
          </div>
        </form>
      </Modal>

      {/* Sheet detail modal */}
      <Modal isOpen={!!showSheet} onClose={() => setShowSheet(null)} title={showSheet?.name || t('teacher.gradeSheetTitle')} maxWidth="640px">
        {showSheet && (
          <div style={{ border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', overflow: 'auto', maxHeight: '400px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ background: 'var(--slate-50)', position: 'sticky', top: 0 }}>
                  <th style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600 }}>{t('teacher.sttColumn')}</th>
                  <th style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600 }}>{t('teacher.nameColumn')}</th>
                  <th style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600 }}>{t('teacher.studentCodeColumn')}</th>
                  <th style={{ padding: '10px 16px', textAlign: 'right', fontWeight: 600 }}>{t('teacher.scoreColumn')}</th>
                </tr>
              </thead>
              <tbody>
                {showSheet.records?.map((r, i) => (
                  <tr key={r.id} style={{ borderTop: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 16px' }}>{i + 1}</td>
                    <td style={{ padding: '10px 16px' }}>{r.student?.student_name}</td>
                    <td style={{ padding: '10px 16px', color: 'var(--text-muted)' }}>{r.student?.student_code || '---'}</td>
                    <td style={{ padding: '10px 16px', textAlign: 'right', fontWeight: 600, color: r.score >= 5 ? 'var(--emerald-600)' : 'var(--red-500)' }}>
                      {r.score ?? '---'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>

      {/* Question Analysis Modal */}
      <Modal isOpen={!!showQuestionModal} onClose={() => { setShowQuestionModal(null); setQuestionAnalysis(null); }} title={t('teacher.questionAnalysisTitle')} maxWidth="800px">
        {questionAnalysis ? (
          <div>
            {/* Overall suggestion */}
            <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 'var(--radius-md)', padding: '16px', marginBottom: '20px' }}>
              <div style={{ fontWeight: 600, marginBottom: '6px' }}>{t('teacher.overallAnalysis')}</div>
              <div style={{ fontSize: '0.875rem', marginBottom: '8px' }}>
                {t('teacher.avgScoreLabel2')}: <strong>{questionAnalysis.overall.avg_score}/{questionAnalysis.overall.max_score}</strong> ({questionAnalysis.overall.avg_pct}%) | {t('teacher.totalStudentsLabel')}: <strong>{questionAnalysis.overall.total_students}</strong>
              </div>
              <div style={{ fontSize: '0.875rem', color: getSuggestionColor(questionAnalysis.overall.suggestion), fontWeight: 500 }}>
                {questionAnalysis.overall.suggestion}
              </div>
            </div>

            {/* Per-question analysis */}
            {questionAnalysis.analysis.map((q, i) => (
              <div key={i} style={{ border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', marginBottom: '12px', overflow: 'hidden' }}>
                <div style={{ background: 'var(--slate-50)', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600 }}>{t('teacher.questionNumber', { num: q.question_number })}</span>
                  <div style={{ display: 'flex', gap: '12px', fontSize: '0.8125rem' }}>
                    <span>{t('teacher.correctAnswerLabel')}: <strong style={{ color: 'var(--emerald-600)' }}>{q.correct_answer}</strong></span>
                    <span>{t('teacher.correctRate')}: <strong style={{ color: q.correct_rate >= 60 ? 'var(--emerald-600)' : 'var(--red-500)' }}>{q.correct_rate}%</strong></span>
                  </div>
                </div>
                <div style={{ padding: '12px 16px' }}>
                  {/* Answer distribution bar */}
                  <div style={{ display: 'flex', gap: '12px', marginBottom: '10px' }}>
                    {Object.entries(typeof q.answers === 'string' ? JSON.parse(q.answers) : (q.answers || {})).map(([key, count]) => {
                      const total = q.total_responses || 1;
                      const pct = (count / total) * 100;
                      return (
                        <div key={key} style={{ flex: 1, textAlign: 'center' }}>
                          <div style={{ height: '60px', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', marginBottom: '4px' }}>
                            <div style={{
                              width: '32px',
                              height: `${Math.max(pct, 5)}%`,
                              background: key === q.correct_answer ? '#10b981' : ANSWER_COLORS[key] || '#94a3b8',
                              borderRadius: '4px 4px 0 0',
                              opacity: key === q.correct_answer ? 1 : 0.6,
                            }} />
                          </div>
                          <div style={{ fontWeight: key === q.correct_answer ? 700 : 500, fontSize: '0.875rem', color: key === q.correct_answer ? 'var(--emerald-600)' : 'var(--text-secondary)' }}>
                            {key}: {count} ({Math.round(pct)}%)
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {/* Suggestion */}
                  <div style={{ fontSize: '0.8125rem', color: getSuggestionColor(q.suggestion), fontWeight: 500, padding: '8px 12px', background: '#fefce8', borderRadius: 'var(--radius-sm)' }}>
                    {q.suggestion}
                  </div>
                </div>
              </div>
            ))}

            {/* Button to re-enter data */}
            <Button variant="secondary" onClick={() => {
              setQuestionForm(questionAnalysis.analysis.map(q => ({
                question_number: q.question_number,
                correct_answer: q.correct_answer,
                answers: typeof q.answers === 'string' ? JSON.parse(q.answers) : (q.answers || { A: 0, B: 0, C: 0, D: 0 }),
              })));
              setQuestionAnalysis(null);
            }} style={{ width: '100%', marginTop: '12px' }}>
              {t('teacher.editQuestionData')}
            </Button>
          </div>
        ) : (
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              {t('teacher.questionInputDesc')}
            </p>

            {/* Question input form */}
            {questionForm.map((q, idx) => (
              <div key={idx} style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '12px 16px', marginBottom: '10px', background: 'var(--slate-50)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{t('teacher.questionNumber', { num: q.question_number })}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <label style={{ fontSize: '0.8125rem' }}>{t('teacher.correctAnswerLabel')}:</label>
                    <select value={q.correct_answer} onChange={(e) => updateQuestion(idx, 'correct_answer', e.target.value)} style={{ padding: '4px 8px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.8125rem' }}>
                      {['A', 'B', 'C', 'D'].map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                    {questionForm.length > 1 && (
                      <button onClick={() => removeQuestion(idx)} style={{ background: 'none', color: 'var(--red-500)', padding: '2px' }}>
                        <X size={16} />
                      </button>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {['A', 'B', 'C', 'D'].map(key => (
                    <div key={key} style={{ flex: 1 }}>
                      <label style={{ fontSize: '0.75rem', color: key === q.correct_answer ? 'var(--emerald-600)' : 'var(--text-muted)', fontWeight: key === q.correct_answer ? 600 : 400 }}>{key}</label>
                      <input
                        type="number" min="0"
                        value={q.answers[key]}
                        onChange={(e) => updateAnswer(idx, key, e.target.value)}
                        style={{ width: '100%', padding: '6px 8px', border: `1px solid ${key === q.correct_answer ? 'var(--emerald-500)' : 'var(--border)'}`, borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', outline: 'none', textAlign: 'center' }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <button onClick={addQuestion} style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'none', color: 'var(--primary)', fontSize: '0.875rem', fontWeight: 500, padding: '8px 0', marginBottom: '16px' }}>
              <Plus size={16} /> {t('teacher.addQuestion')}
            </button>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <Button variant="secondary" onClick={() => { setShowQuestionModal(null); setQuestionAnalysis(null); }}>{t('common.cancel')}</Button>
              <Button onClick={saveQuestions} loading={savingQuestions}>{t('teacher.analyzeButton')}</Button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
