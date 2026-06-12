import React from 'react';
import Sidebar from './Sidebar';
import './DashboardLayout.css';

export default function DashboardLayout({ children, title, subtitle }) {
  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        {(title || subtitle) && (
          <div className="page-header">
            {title && <h1 className="page-title">{title}</h1>}
            {subtitle && <p className="page-subtitle">{subtitle}</p>}
          </div>
        )}
        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}
