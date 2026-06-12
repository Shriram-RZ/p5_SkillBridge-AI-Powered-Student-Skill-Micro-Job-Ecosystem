import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { api } from '../lib/api';
import './MicroJobs.css';

export default function MicroJobs() {
  const [jobs, setJobs] = useState([]);
  const [matches, setMatches] = useState([]);
  const [tab, setTab] = useState('browse');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [matchLoading, setMatchLoading] = useState(false);
  const [applyJob, setApplyJob] = useState(null);
  const [applyLoading, setApplyLoading] = useState(false);

  useEffect(() => {
    api.get('/api/v1/jobs')
      .then(setJobs)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const loadMatches = () => {
    setMatchLoading(true);
    api.get('/api/v1/jobs/matches/me')
      .then(setMatches)
      .catch(() => {})
      .finally(() => setMatchLoading(false));
  };

  useEffect(() => { if (tab === 'matches') loadMatches(); }, [tab]);

  const handleApply = async (jobId) => {
    setApplyLoading(true);
    try {
      await api.post('/api/v1/jobs/applications', { targetType: 'micro_job', targetId: jobId });
      setApplyJob(null);
      alert('Application submitted!');
    } catch (err) {
      alert(err.message);
    } finally {
      setApplyLoading(false);
    }
  };

  const filtered = jobs.filter(j =>
    !search || j.title.toLowerCase().includes(search.toLowerCase()) ||
    j.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout title="Micro Jobs" subtitle="Find short-term projects and get AI-matched to the best fit">
      <div className="jobs-tabs">
        <button className={`tab-btn${tab === 'browse' ? ' active' : ''}`} onClick={() => setTab('browse')}>Browse Jobs</button>
        <button className={`tab-btn${tab === 'matches' ? ' active' : ''}`} onClick={() => setTab('matches')}>AI Matches</button>
        <button className={`tab-btn${tab === 'applied' ? ' active' : ''}`} onClick={() => setTab('applied')}>My Applications</button>
      </div>

      {tab === 'browse' && (
        <>
          <div className="jobs-search">
            <input className="form-input" placeholder="Search jobs..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          {loading ? <div className="page-loader"><div className="spinner" /></div> : (
            <div className="jobs-grid">
              {filtered.length > 0 ? filtered.map(job => (
                <JobCard key={job._id} job={job} onApply={() => setApplyJob(job)} />
              )) : <div className="empty-state"><h3>No jobs found</h3></div>}
            </div>
          )}
        </>
      )}

      {tab === 'matches' && (
        <>
          {matchLoading ? <div className="page-loader"><div className="spinner" /></div> : (
            <div className="jobs-grid">
              {matches.length > 0 ? matches.map((m, i) => (
                <div key={i} className="job-card">
                  <div className="job-match-score">
                    <span style={{ color: m.score >= 70 ? 'var(--success)' : m.score >= 50 ? 'var(--warning)' : 'var(--danger)' }}>
                      {Math.round(m.score)}% match
                    </span>
                  </div>
                  <JobCard job={m.job} onApply={() => setApplyJob(m.job)} hideApply={false} />
                  {m.reasons?.length > 0 && (
                    <div className="job-reasons">
                      {m.reasons.slice(0, 2).map((r, j) => <span key={j} className="tag">{r}</span>)}
                    </div>
                  )}
                </div>
              )) : <div className="empty-state card"><h3>No matches yet</h3><p>Make sure your profile has skills listed.</p></div>}
            </div>
          )}
        </>
      )}

      {tab === 'applied' && <AppliedTab />}

      {applyJob && (
        <div className="modal-overlay" onClick={() => setApplyJob(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <h3 className="mb-4">Apply to: {applyJob.title}</h3>
            <p className="text-muted text-sm mb-4">The AI will generate a proposal for you. You can also review it after applying.</p>
            <div className="flex gap-4">
              <button className="btn btn-primary" onClick={() => handleApply(applyJob._id)} disabled={applyLoading}>
                {applyLoading ? <span className="spinner" /> : 'Apply with AI Proposal'}
              </button>
              <button className="btn btn-secondary" onClick={() => setApplyJob(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

function JobCard({ job, onApply }) {
  if (!job) return null;
  return (
    <div className="job-card-inner">
      <div className="job-card-header">
        <h3 className="job-title">{job.title}</h3>
        {job.remote && <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>Remote</span>}
      </div>
      <p className="job-desc">{job.description?.slice(0, 150)}{job.description?.length > 150 ? '...' : ''}</p>
      {job.skillsRequired?.length > 0 && (
        <div className="job-skills">
          {job.skillsRequired.slice(0, 4).map(s => <span key={s} className="tag">{s}</span>)}
        </div>
      )}
      {job.budgetMin && <p className="job-budget text-sm text-muted">Budget: ${job.budgetMin}–${job.budgetMax}</p>}
      <button className="btn btn-primary btn-sm" onClick={onApply}>Apply</button>
    </div>
  );
}

function AppliedTab() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get('/api/v1/jobs/applications/me').then(setApps).catch(() => {}).finally(() => setLoading(false));
  }, []);
  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  if (!apps.length) return <div className="empty-state card"><h3>No applications yet</h3></div>;
  return (
    <div className="jobs-grid">
      {apps.map(a => (
        <div key={a._id} className="job-card-inner">
          <div className="job-card-header">
            <span className="text-muted text-sm">{a.targetType.replace('_', ' ')}</span>
            <span className={`badge ${a.status === 'accepted' ? 'badge-success' : a.status === 'rejected' ? '' : 'badge-muted'}`}>{a.status}</span>
          </div>
          {a.proposal && <p className="text-sm text-muted">{a.proposal.slice(0, 200)}...</p>}
        </div>
      ))}
    </div>
  );
}
