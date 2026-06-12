import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { api } from '../lib/api';
import './SkillAnalyzer.css';

export default function SkillAnalyzer() {
  const [form, setForm] = useState({ resumeText: '', githubUrl: '', targetRole: '', linkedinSummary: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);

  useEffect(() => {
    api.get('/api/v1/skills/history').then(setHistory).catch(() => {});
  }, []);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/api/v1/skills/analyze', form);
      setResult(res);
      api.get('/api/v1/skills/history').then(setHistory).catch(() => {});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const analysis = result || history[0];

  return (
    <DashboardLayout title="Skill Analyzer" subtitle="AI-powered assessment of your technical and soft skills">
      <div className="skill-layout">
        <div className="skill-form-col">
          <div className="card">
            <h3 className="mb-4">Analyze your skills</h3>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleAnalyze}>
              <div className="form-group">
                <label className="form-label">Target Role</label>
                <input className="form-input" value={form.targetRole} onChange={e => setForm(f => ({ ...f, targetRole: e.target.value }))} placeholder="e.g. Full Stack Developer" />
              </div>
              <div className="form-group">
                <label className="form-label">GitHub URL</label>
                <input className="form-input" value={form.githubUrl} onChange={e => setForm(f => ({ ...f, githubUrl: e.target.value }))} placeholder="https://github.com/username" />
              </div>
              <div className="form-group">
                <label className="form-label">Resume Text</label>
                <textarea className="form-input skill-textarea" value={form.resumeText} onChange={e => setForm(f => ({ ...f, resumeText: e.target.value }))} placeholder="Paste your resume text here..." rows={8} />
              </div>
              <div className="form-group">
                <label className="form-label">LinkedIn Summary (optional)</label>
                <textarea className="form-input" value={form.linkedinSummary} onChange={e => setForm(f => ({ ...f, linkedinSummary: e.target.value }))} placeholder="Paste your LinkedIn about section..." rows={3} />
              </div>
              <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                {loading ? <><span className="spinner" /> Analyzing...</> : 'Analyze Skills'}
              </button>
            </form>
          </div>
        </div>

        <div className="skill-result-col">
          {analysis ? (
            <>
              <div className="grid-2">
                {[
                  { label: 'Overall Score', value: analysis.overallScore, color: 'var(--primary)' },
                  { label: 'Technical', value: analysis.technicalScore, color: 'var(--secondary)' },
                  { label: 'Soft Skills', value: analysis.softScore, color: 'var(--success)' },
                  { label: 'Job Readiness', value: analysis.jobReadiness, color: 'var(--warning)' },
                ].map(s => (
                  <div key={s.label} className="stat-card">
                    <div className="stat-label">{s.label}</div>
                    <div className="stat-value" style={{ color: s.color }}>{Math.round(s.value)}%</div>
                  </div>
                ))}
              </div>

              {analysis.radar && (
                <div className="card mt-4">
                  <h3 className="mb-4">Skill Radar</h3>
                  <div className="skill-bars">
                    {Object.entries(analysis.radar).map(([skill, score]) => (
                      <div key={skill} className="skill-bar-row">
                        <div className="skill-bar-label-row">
                          <span>{skill}</span>
                          <span className="text-muted text-sm">{Math.round(score)}</span>
                        </div>
                        <div className="progress-bar">
                          <div className="progress-bar-fill" style={{ width: `${score}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {analysis.summary && (
                <div className="card mt-4 alert alert-info" style={{ marginBottom: 0 }}>
                  <strong>AI Summary</strong>
                  <p className="mt-2" style={{ lineHeight: 1.7 }}>{analysis.summary}</p>
                </div>
              )}

              <div className="grid-2 mt-4">
                {analysis.strengths?.length > 0 && (
                  <div className="card">
                    <h4 className="mb-4" style={{ color: 'var(--success)' }}>✓ Strengths</h4>
                    <ul className="bullet-list">
                      {analysis.strengths.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                )}
                {analysis.weaknesses?.length > 0 && (
                  <div className="card">
                    <h4 className="mb-4" style={{ color: 'var(--warning)' }}>△ Areas to Improve</h4>
                    <ul className="bullet-list">
                      {analysis.weaknesses.map((w, i) => <li key={i}>{w}</li>)}
                    </ul>
                  </div>
                )}
              </div>

              {analysis.growthRecommendations?.length > 0 && (
                <div className="card mt-4">
                  <h3 className="mb-4">Growth Recommendations</h3>
                  <div className="recs-list">
                    {analysis.growthRecommendations.map((r, i) => (
                      <div key={i} className="rec-item">
                        <div className="rec-header">
                          <span className="rec-title">{r.title}</span>
                          <span className="badge badge-muted">{r.duration_weeks}w</span>
                        </div>
                        <p className="text-muted text-sm mt-2">{r.why}</p>
                        <p className="text-sm mt-2"><strong>Action:</strong> {r.action}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state card">
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>◎</div>
              <h3>Run your first analysis</h3>
              <p>Paste your resume and GitHub URL to get a complete AI skill assessment.</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
