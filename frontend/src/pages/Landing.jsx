import React from 'react';
import { Link } from 'react-router-dom';
import './Landing.css';

const FEATURES = [
  { icon: '◎', title: 'AI Skill Analyzer', desc: 'Get a full skill assessment with radar chart, scores, and personalized growth recommendations.' },
  { icon: '◈', title: 'Career Roadmap', desc: 'AI-generated step-by-step roadmaps tailored to your target role and current skill level.' },
  { icon: '◇', title: 'Micro Jobs', desc: 'Find and apply to real micro-jobs. AI matches you to the best opportunities and writes your proposal.' },
  { icon: '◉', title: 'Study Assistant', desc: 'Your always-available AI tutor for any topic — summarize, quiz, debug, explain with examples.' },
  { icon: '◆', title: 'Portfolio Builder', desc: 'AI writes compelling case studies and descriptions for your projects.' },
  { icon: '⬡', title: 'Collaboration', desc: 'Find teammates for hackathons, group projects, and study sessions.' },
];

export default function Landing() {
  return (
    <div className="landing">
      <nav className="landing-nav">
        <div className="landing-nav-inner">
          <div className="landing-brand">
            <span className="landing-logo">⬡</span>
            <span>SkillBridge</span>
          </div>
          <div className="landing-nav-links">
            <Link to="/login" className="btn btn-ghost btn-sm">Sign in</Link>
            <Link to="/signup" className="btn btn-primary btn-sm">Get started</Link>
          </div>
        </div>
      </nav>

      <section className="landing-hero">
        <div className="hero-badge">AI-Powered Career Platform for Students</div>
        <h1 className="hero-title">
          Bridge the gap between<br />
          <span className="hero-gradient">skills and opportunities</span>
        </h1>
        <p className="hero-desc">
          SkillBridge uses AI to analyze your skills, build personalized career roadmaps,
          match you with micro-jobs, and prepare you for interviews — all in one place.
        </p>
        <div className="hero-cta">
          <Link to="/signup" className="btn btn-primary btn-lg">Start for free</Link>
          <Link to="/login" className="btn btn-secondary btn-lg">Sign in</Link>
        </div>
        <div className="hero-stats">
          <div className="hero-stat"><span className="hero-stat-value">10K+</span><span className="hero-stat-label">Students</span></div>
          <div className="hero-stat-divider" />
          <div className="hero-stat"><span className="hero-stat-value">5K+</span><span className="hero-stat-label">Jobs Posted</span></div>
          <div className="hero-stat-divider" />
          <div className="hero-stat"><span className="hero-stat-value">95%</span><span className="hero-stat-label">Job Readiness</span></div>
        </div>
      </section>

      <section className="landing-features">
        <div className="features-inner">
          <h2 className="features-title">Everything you need to launch your career</h2>
          <p className="features-subtitle">Powered by Groq's Llama 3.3 70B — fast, accurate, and always on.</p>
          <div className="features-grid">
            {FEATURES.map(f => (
              <div key={f.title} className="feature-card">
                <span className="feature-icon">{f.icon}</span>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-cta-section">
        <div className="cta-inner">
          <h2>Ready to accelerate your career?</h2>
          <p>Join thousands of students getting AI-powered guidance every day.</p>
          <Link to="/signup" className="btn btn-primary btn-lg">Get started — it's free</Link>
        </div>
      </section>

      <footer className="landing-footer">
        <p>© 2025 SkillBridge · Built with Express.js, React, and MongoDB</p>
      </footer>
    </div>
  );
}
