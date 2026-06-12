import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { api } from '../lib/api';

export default function Collaboration() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', type: 'project', skillsNeeded: '' });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    api.get('/api/v1/collaboration').then(setRooms).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await api.post('/api/v1/collaboration', { ...form, skillsNeeded: form.skillsNeeded.split(',').map(s => s.trim()).filter(Boolean) });
      setRooms(r => [res, ...r]);
      setShowForm(false);
    } catch (err) { alert(err.message); }
    finally { setCreating(false); }
  };

  const join = async (id) => {
    await api.post(`/api/v1/collaboration/${id}/join`, { role: 'member' });
    alert('Joined!');
  };

  return (
    <DashboardLayout title="Collaboration" subtitle="Find teammates for hackathons, projects, and study groups">
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1.25rem' }}>
        <button className="btn btn-primary" onClick={() => setShowForm(v => !v)}>{showForm ? 'Cancel' : '+ Create Room'}</button>
      </div>

      {showForm && (
        <div className="card mb-4">
          <h3 className="mb-4">Create Collaboration Room</h3>
          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input className="form-input" required value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Building an AI resume parser" />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-input" rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="What's the project about?" />
            </div>
            <div className="form-group">
              <label className="form-label">Type</label>
              <select className="form-input" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                <option value="project">Project</option>
                <option value="hackathon">Hackathon</option>
                <option value="study_group">Study Group</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Skills Needed (comma-separated)</label>
              <input className="form-input" value={form.skillsNeeded} onChange={e => setForm(f => ({ ...f, skillsNeeded: e.target.value }))} placeholder="React, Node.js, Python" />
            </div>
            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating ? <span className="spinner" /> : 'Create Room'}
            </button>
          </form>
        </div>
      )}

      {loading ? <div className="page-loader"><div className="spinner" /></div> : (
        <div className="grid-3">
          {rooms.length > 0 ? rooms.map(r => (
            <div key={r._id} className="card">
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <h3 style={{ fontSize: '1rem' }}>{r.title}</h3>
                <span className="badge badge-muted" style={{ flexShrink: 0 }}>{r.type.replace('_', ' ')}</span>
              </div>
              {r.description && <p className="text-muted text-sm" style={{ marginBottom: '0.75rem' }}>{r.description}</p>}
              {r.skillsNeeded?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.75rem' }}>
                  {r.skillsNeeded.slice(0, 4).map(s => <span key={s} className="tag">{s}</span>)}
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span className="text-muted text-xs">{r.members?.length || 0} members</span>
                <button className="btn btn-primary btn-sm" onClick={() => join(r._id)}>Join</button>
              </div>
            </div>
          )) : (
            <div className="empty-state card" style={{ gridColumn: '1 / -1' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>◈</div>
              <h3>No rooms yet</h3>
              <p>Create the first collaboration room!</p>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
