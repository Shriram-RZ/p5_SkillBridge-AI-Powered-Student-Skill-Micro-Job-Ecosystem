import React, { useState } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { api } from '../lib/api';
import useAuthStore from '../lib/authStore';

export default function Settings() {
  const user = useAuthStore(s => s.user);
  const setUser = useAuthStore(s => s.setUser);
  const [form, setForm] = useState({ fullName: user?.fullName || '', avatarUrl: user?.avatarUrl || '' });
  const [profile, setProfile] = useState({
    headline: user?.studentProfile?.headline || '',
    bio: user?.studentProfile?.bio || '',
    githubUrl: user?.studentProfile?.githubUrl || '',
    websiteUrl: user?.studentProfile?.websiteUrl || '',
    targetRole: user?.studentProfile?.targetRole || '',
    skills: (user?.studentProfile?.skills || []).join(', '),
    interests: (user?.studentProfile?.interests || []).join(', '),
  });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const saveAccount = async (e) => {
    e.preventDefault();
    setSaving(true); setError(''); setSuccess('');
    try {
      const updated = await api.patch('/api/v1/users/me', form);
      setUser({ ...user, ...updated });
      setSuccess('Account updated!');
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true); setError(''); setSuccess('');
    try {
      const payload = { ...profile, skills: profile.skills.split(',').map(s => s.trim()).filter(Boolean), interests: profile.interests.split(',').map(s => s.trim()).filter(Boolean) };
      const updated = await api.patch('/api/v1/users/me/profile', payload);
      setUser({ ...user, studentProfile: updated });
      setSuccess('Profile updated!');
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  return (
    <DashboardLayout title="Settings" subtitle="Manage your account and profile">
      <div style={{ maxWidth: 640 }}>
        {success && <div className="alert alert-success">{success}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <div className="card mb-4">
          <h3 className="mb-4">Account</h3>
          <form onSubmit={saveAccount}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Avatar URL</label>
              <input className="form-input" value={form.avatarUrl} onChange={e => setForm(f => ({ ...f, avatarUrl: e.target.value }))} placeholder="https://..." />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" value={user?.email || ''} disabled style={{ opacity: 0.6 }} />
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <input className="form-input" value={user?.role || ''} disabled style={{ opacity: 0.6 }} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? <span className="spinner" /> : 'Save Account'}</button>
          </form>
        </div>

        {user?.role === 'student' && (
          <div className="card">
            <h3 className="mb-4">Student Profile</h3>
            <form onSubmit={saveProfile}>
              <div className="form-group">
                <label className="form-label">Headline</label>
                <input className="form-input" value={profile.headline} onChange={e => setProfile(p => ({ ...p, headline: e.target.value }))} placeholder="Full Stack Developer & AI Enthusiast" />
              </div>
              <div className="form-group">
                <label className="form-label">Target Role</label>
                <input className="form-input" value={profile.targetRole} onChange={e => setProfile(p => ({ ...p, targetRole: e.target.value }))} placeholder="Backend Engineer" />
              </div>
              <div className="form-group">
                <label className="form-label">Bio</label>
                <textarea className="form-input" rows={3} value={profile.bio} onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))} placeholder="A bit about yourself..." />
              </div>
              <div className="form-group">
                <label className="form-label">GitHub URL</label>
                <input className="form-input" value={profile.githubUrl} onChange={e => setProfile(p => ({ ...p, githubUrl: e.target.value }))} placeholder="https://github.com/username" />
              </div>
              <div className="form-group">
                <label className="form-label">Skills (comma-separated)</label>
                <input className="form-input" value={profile.skills} onChange={e => setProfile(p => ({ ...p, skills: e.target.value }))} placeholder="React, Python, PostgreSQL" />
              </div>
              <div className="form-group">
                <label className="form-label">Interests (comma-separated)</label>
                <input className="form-input" value={profile.interests} onChange={e => setProfile(p => ({ ...p, interests: e.target.value }))} placeholder="AI, Open Source, Web Dev" />
              </div>
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? <span className="spinner" /> : 'Save Profile'}</button>
            </form>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
