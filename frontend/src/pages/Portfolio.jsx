import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { api } from '../lib/api';
import './Portfolio.css';

export default function Portfolio() {
  const [portfolios, setPortfolios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', summary: '', projects: [] });
  const [projectInput, setProjectInput] = useState({ title: '', description: '', stack: '' });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/api/v1/portfolio').then(setPortfolios).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const addProject = () => {
    if (!projectInput.title) return;
    const proj = { ...projectInput, stack: projectInput.stack.split(',').map(s => s.trim()).filter(Boolean) };
    setForm(f => ({ ...f, projects: [...f.projects, proj] }));
    setProjectInput({ title: '', description: '', stack: '' });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError(''); setCreating(true);
    try {
      const res = await api.post('/api/v1/portfolio', form);
      setPortfolios(p => [res, ...p]);
      setShowForm(false);
      setForm({ title: '', summary: '', projects: [] });
    } catch (err) { setError(err.message); }
    finally { setCreating(false); }
  };

  const publishPortfolio = async (id) => {
    const updated = await api.post(`/api/v1/portfolio/${id}/publish`, {});
    setPortfolios(p => p.map(item => item._id === updated._id ? updated : item));
  };

  return (
    <DashboardLayout title="Portfolio" subtitle="AI-generated case studies and portfolio content">
      <div className="portfolio-header-row">
        <div />
        <button className="btn btn-primary" onClick={() => setShowForm(v => !v)}>
          {showForm ? 'Cancel' : '+ New Portfolio'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-4">
          <h3 className="mb-4">Create Portfolio</h3>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label className="form-label">Portfolio Title *</label>
              <input className="form-input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required placeholder="My Developer Portfolio" />
            </div>
            <div className="form-group">
              <label className="form-label">Summary (optional — AI will generate if blank)</label>
              <textarea className="form-input" rows={3} value={form.summary} onChange={e => setForm(f => ({ ...f, summary: e.target.value }))} placeholder="Brief description of who you are..." />
            </div>

            <div className="portfolio-projects-section">
              <h4 className="mb-4">Add Projects</h4>
              <div className="project-add-form">
                <input className="form-input" placeholder="Project title" value={projectInput.title} onChange={e => setProjectInput(p => ({ ...p, title: e.target.value }))} />
                <input className="form-input" placeholder="Stack (comma-separated)" value={projectInput.stack} onChange={e => setProjectInput(p => ({ ...p, stack: e.target.value }))} />
                <textarea className="form-input" placeholder="Description" rows={2} value={projectInput.description} onChange={e => setProjectInput(p => ({ ...p, description: e.target.value }))} />
                <button type="button" className="btn btn-secondary btn-sm" onClick={addProject}>Add Project</button>
              </div>
              {form.projects.length > 0 && (
                <div className="project-tags">
                  {form.projects.map((p, i) => (
                    <span key={i} className="project-tag">
                      {p.title}
                      <button type="button" onClick={() => setForm(f => ({ ...f, projects: f.projects.filter((_, j) => j !== i) }))}>×</button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating ? <><span className="spinner" /> Generating with AI...</> : 'Create Portfolio'}
            </button>
          </form>
        </div>
      )}

      {loading ? <div className="page-loader"><div className="spinner" /></div> : (
        <div className="portfolio-grid">
          {portfolios.length > 0 ? portfolios.map(p => (
            <div key={p._id} className="portfolio-card">
              <div className="portfolio-card-header">
                <h3>{p.title}</h3>
                {p.isPublished ? <span className="badge badge-success">Published</span> : <span className="badge badge-muted">Draft</span>}
              </div>
              {p.summary && <p className="text-muted text-sm">{p.summary}</p>}
              {p.projects?.length > 0 && (
                <div className="portfolio-projects">
                  {p.projects.map((proj, i) => (
                    <div key={i} className="portfolio-project-item">
                      <span className="font-bold text-sm">{proj.title}</span>
                      {proj.stack?.length > 0 && (
                        <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
                          {proj.stack.slice(0, 3).map(s => <span key={s} className="tag">{s}</span>)}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
              <div className="portfolio-card-footer">
                {!p.isPublished && <button className="btn btn-secondary btn-sm" onClick={() => publishPortfolio(p._id)}>Publish</button>}
                {p.isPublished && p.publicSlug && (
                  <a href={`/portfolio/public/${p.publicSlug}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">View Public</a>
                )}
              </div>
            </div>
          )) : (
            <div className="empty-state card">
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>◆</div>
              <h3>No portfolios yet</h3>
              <p>Create your first AI-generated portfolio to showcase your work.</p>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
