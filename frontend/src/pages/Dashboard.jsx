import React, { useEffect, useState } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { api } from '../lib/api';
import useAuthStore from '../lib/authStore';
import './Dashboard.css';

export default function Dashboard() {
  const user = useAuthStore(s => s.user);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/v1/dashboard/overview')
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <DashboardLayout title="Dashboard">
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div className="spinner" style={{ width: 40, height: 40 }} /></div>
    </DashboardLayout>
  );

  const skillData = data?.skill || {};
  const radar = skillData.radar || {};

  return (
    <DashboardLayout
      title={`Welcome back, ${user?.fullName?.split(' ')[0]} 👋`}
      subtitle="Here's your career progress overview"
    >
      {/* XP / Level / Streak */}
      <div className="grid-4 mb-4">
        <div className="stat-card">
          <div className="stat-label">XP Points</div>
          <div className="stat-value">{data?.user?.xp || 0}</div>
          <div className="stat-hint">Level {data?.user?.level || 1}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Streak</div>
          <div className="stat-value">{data?.user?.streakDays || 0}</div>
          <div className="stat-hint">days</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Applications</div>
          <div className="stat-value">{data?.applicationsSent || 0}</div>
          <div className="stat-hint">sent</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Job Readiness</div>
          <div className="stat-value">{Math.round(skillData.jobReadiness || 0)}%</div>
          <div className="stat-hint">overall score: {Math.round(skillData.overallScore || 0)}</div>
        </div>
      </div>

      <div className="dashboard-bottom">
        {/* Radar */}
        <div className="card">
          <h3 className="mb-4">Skill Radar</h3>
          {Object.keys(radar).length > 0 ? (
            <div className="skill-bars">
              {Object.entries(radar).map(([skill, score]) => (
                <div key={skill} className="skill-bar-row">
                  <div className="skill-bar-label">
                    <span>{skill}</span>
                    <span className="text-muted text-sm">{Math.round(score)}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-bar-fill" style={{ width: `${score}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>No skill analysis yet.</p>
              <a href="/skill-analyzer" className="btn btn-primary btn-sm mt-2">Analyze Skills</a>
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="card">
          <h3 className="mb-4">Recent Notifications</h3>
          {data?.notifications?.length > 0 ? (
            <div className="notif-list">
              {data.notifications.map((n) => (
                <div key={n.id} className="notif-item">
                  <div className="notif-kind-dot" data-kind={n.kind} />
                  <div>
                    <div className="notif-title">{n.title}</div>
                    {n.body && <div className="text-muted text-sm">{n.body}</div>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state"><p>No notifications yet.</p></div>
          )}
        </div>

        {/* Achievements */}
        <div className="card dashboard-achievements">
          <h3 className="mb-4">Achievements</h3>
          {data?.achievements?.length > 0 ? (
            <div className="achievements-grid">
              {data.achievements.map((a) => (
                <div key={a.code} className="achievement-item">
                  <div className="achievement-icon">{a.icon || '⭐'}</div>
                  <div className="achievement-title">{a.title}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state"><p>Complete tasks to earn badges!</p></div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
