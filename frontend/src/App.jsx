import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './lib/authStore';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import SkillAnalyzer from './pages/SkillAnalyzer';
import CareerRoadmap from './pages/CareerRoadmap';
import MicroJobs from './pages/MicroJobs';
import StudyAssistant from './pages/StudyAssistant';
import Portfolio from './pages/Portfolio';
import Collaboration from './pages/Collaboration';
import Settings from './pages/Settings';

function RequireAuth({ children }) {
  const user = useAuthStore(s => s.user);
  const loading = useAuthStore(s => s.loading);
  if (loading) return <div className="page-loader"><div className="spinner" style={{ width: 40, height: 40 }} /></div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function GuestOnly({ children }) {
  const user = useAuthStore(s => s.user);
  const loading = useAuthStore(s => s.loading);
  if (loading) return <div className="page-loader"><div className="spinner" style={{ width: 40, height: 40 }} /></div>;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  const bootstrap = useAuthStore(s => s.bootstrap);
  useEffect(() => { bootstrap(); }, [bootstrap]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
        <Route path="/signup" element={<GuestOnly><Signup /></GuestOnly>} />
        <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
        <Route path="/skill-analyzer" element={<RequireAuth><SkillAnalyzer /></RequireAuth>} />
        <Route path="/career-roadmap" element={<RequireAuth><CareerRoadmap /></RequireAuth>} />
        <Route path="/micro-jobs" element={<RequireAuth><MicroJobs /></RequireAuth>} />
        <Route path="/study-assistant" element={<RequireAuth><StudyAssistant /></RequireAuth>} />
        <Route path="/portfolio" element={<RequireAuth><Portfolio /></RequireAuth>} />
        <Route path="/collaboration" element={<RequireAuth><Collaboration /></RequireAuth>} />
        <Route path="/settings" element={<RequireAuth><Settings /></RequireAuth>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
