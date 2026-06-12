import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import useAuthStore from '../../lib/authStore';
import './Sidebar.css';

const NAV = [
  { path: '/dashboard', label: 'Dashboard', icon: '⊞' },
  { path: '/skill-analyzer', label: 'Skill Analyzer', icon: '◎' },
  { path: '/career-roadmap', label: 'Career Roadmap', icon: '◈' },
  { path: '/micro-jobs', label: 'Micro Jobs', icon: '◇' },
  { path: '/study-assistant', label: 'Study Assistant', icon: '◉' },
  { path: '/portfolio', label: 'Portfolio', icon: '◆' },
  { path: '/collaboration', label: 'Collaboration', icon: '◈' },
];

export default function Sidebar() {
  const logout = useAuthStore(s => s.logout);
  const user = useAuthStore(s => s.user);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="sidebar-logo">⬡</span>
        <span className="sidebar-name">SkillBridge</span>
      </div>

      <nav className="sidebar-nav">
        {NAV.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <NavLink to="/settings" className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
          <span className="sidebar-icon">⚙</span>
          <span>Settings</span>
        </NavLink>
        <div className="sidebar-user">
          <div className="sidebar-avatar">{user?.fullName?.[0]?.toUpperCase() || 'U'}</div>
          <div className="sidebar-user-info">
            <span className="sidebar-user-name">{user?.fullName}</span>
            <span className="sidebar-user-role">{user?.role}</span>
          </div>
        </div>
        <button className="btn btn-ghost btn-sm sidebar-logout" onClick={handleLogout}>Sign out</button>
      </div>
    </aside>
  );
}
