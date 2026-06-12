import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { api } from '../lib/api';
import './CareerRoadmap.css';

const STEP_CATEGORIES = { skill: '#6366f1', project: '#06b6d4', interview: '#f59e0b', networking: '#10b981', portfolio: '#ec4899' };

export default function CareerRoadmap() {
  const [form, setForm] = useState({ targetRole: '', timeframeMonths: 6 });
  const [roadmaps, setRoadmaps] = useState([]);
  const [active, setActive] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/api/v1/roadmap').then(d => { setRoadmaps(d); if (d.length) setActive(d[0]); }).catch(() => {});
  }, []);

  const generate = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const res = await api.post('/api/v1/roadmap/', form);
      setRoadmaps(r => [res, ...r]);
      setActive(res);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const toggleStep = async (roadmapId, stepId) => {
    try {
      const updated = await api.post(`/api/v1/roadmap/${roadmapId}/steps/${stepId}/toggle`, {});
      setRoadmaps(r => r.map(m => m._id === updated._id ? updated : m));
      setActive(a => a?._id === updated._id ? updated : a);
    } catch {}
  };

  const completed = active?.steps?.filter(s => s.completed).length || 0;
  const total = active?.steps?.length || 0;

  return (
    <DashboardLayout title="Career Roadmap" subtitle="AI-generated step-by-step plan tailored to your goals">
      <div className="roadmap-layout">
        <div className="roadmap-sidebar-col">
          <div className="card mb-4">
            <h3 className="mb-4">Generate Roadmap</h3>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={generate}>
              <div className="form-group">
                <label className="form-label">Target Role *</label>
                <input className="form-input" value={form.targetRole} onChange={e => setForm(f => ({ ...f, targetRole: e.target.value }))} placeholder="e.g. Backend Engineer" required />
              </div>
              <div className="form-group">
                <label className="form-label">Timeframe (months)</label>
                <input type="number" className="form-input" value={form.timeframeMonths} onChange={e => setForm(f => ({ ...f, timeframeMonths: parseInt(e.target.value) }))} min={1} max={24} />
              </div>
              <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                {loading ? <><span className="spinner" /> Generating...</> : 'Generate Roadmap'}
              </button>
            </form>
          </div>

          {roadmaps.length > 0 && (
            <div className="card">
              <h4 className="mb-4">My Roadmaps</h4>
              <div className="roadmap-list">
                {roadmaps.map(r => (
                  <button key={r._id} className={`roadmap-list-item${active?._id === r._id ? ' active' : ''}`} onClick={() => setActive(r)}>
                    <span className="roadmap-list-role">{r.targetRole}</span>
                    <span className="text-muted text-xs">{r.timeframeMonths}mo</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="roadmap-main-col">
          {active ? (
            <>
              <div className="card mb-4">
                <div className="roadmap-header">
                  <div>
                    <h2>{active.targetRole}</h2>
                    <p className="text-muted text-sm mt-2">{active.summary}</p>
                  </div>
                  <div className="roadmap-progress-circle">
                    <span className="roadmap-progress-num">{completed}/{total}</span>
                    <span className="roadmap-progress-label">steps</span>
                  </div>
                </div>
                <div className="progress-bar mt-4">
                  <div className="progress-bar-fill" style={{ width: total ? `${(completed / total) * 100}%` : '0%' }} />
                </div>
              </div>

              <div className="steps-list">
                {active.steps?.map((step, idx) => (
                  <div key={step._id} className={`step-item${step.completed ? ' completed' : ''}`}>
                    <button className="step-check" onClick={() => toggleStep(active._id, step._id)}>
                      {step.completed ? '✓' : (idx + 1)}
                    </button>
                    <div className="step-body">
                      <div className="step-header">
                        <span className="step-title">{step.title}</span>
                        <div className="step-meta">
                          {step.category && <span className="badge" style={{ background: STEP_CATEGORIES[step.category] || 'var(--primary)', fontSize: '0.7rem' }}>{step.category}</span>}
                          {step.durationWeeks && <span className="text-muted text-xs">{step.durationWeeks}w</span>}
                        </div>
                      </div>
                      {step.description && <p className="step-desc">{step.description}</p>}
                      {step.resources?.length > 0 && (
                        <div className="step-resources">
                          {step.resources.map((r, i) => (
                            <a key={i} href={r.url} target="_blank" rel="noopener noreferrer" className="step-resource-link">{r.label}</a>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="empty-state card">
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>◈</div>
              <h3>No roadmaps yet</h3>
              <p>Generate your first AI career roadmap to get started.</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
