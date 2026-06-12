import React, { useState, useEffect, useRef } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { api } from '../lib/api';
import useAuthStore from '../lib/authStore';
import './StudyAssistant.css';

const BASE_URL = import.meta.env.VITE_API_URL || '';

const KIND_LABELS = { study: 'Study Assistant', mentor: 'Mentor', interview: 'Interview Coach', proposal: 'Proposal Writer' };

export default function StudyAssistant() {
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [kind, setKind] = useState('study');
  const messagesEndRef = useRef(null);
  const token = typeof window !== 'undefined' ? localStorage.getItem('sb_token') : null;

  useEffect(() => {
    api.get('/api/v1/chat/sessions').then(setSessions).catch(() => {});
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const createSession = async () => {
    const session = await api.post('/api/v1/chat/sessions', { kind, title: `${KIND_LABELS[kind]} — ${new Date().toLocaleDateString()}` });
    setSessions(s => [session, ...s]);
    setActiveSession(session);
    setMessages([]);
  };

  const loadSession = async (session) => {
    setActiveSession(session);
    const data = await api.get(`/api/v1/chat/sessions/${session._id}`);
    setMessages(data.messages || []);
  };

  const sendMessage = async () => {
    if (!input.trim() || !activeSession) return;
    const content = input.trim();
    setInput('');
    setMessages(m => [...m, { role: 'user', content, _id: Date.now() }]);
    setStreaming(true);

    try {
      const response = await fetch(`${BASE_URL}/api/v1/chat/sessions/${activeSession._id}/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        credentials: 'include',
        body: JSON.stringify({ content }),
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = '';
      const tempId = Date.now() + 1;
      setMessages(m => [...m, { role: 'assistant', content: '', _id: tempId, streaming: true }]);

      let buffer = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();
        for (const line of lines) {
          if (!line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === '[DONE]') continue;
          try {
            const chunk = JSON.parse(payload);
            if (chunk.delta) {
              fullText += chunk.delta;
              setMessages(m => m.map(msg => msg._id === tempId ? { ...msg, content: fullText } : msg));
            }
          } catch {}
        }
      }
      setMessages(m => m.map(msg => msg._id === tempId ? { ...msg, streaming: false } : msg));
    } catch (err) {
      setMessages(m => [...m, { role: 'assistant', content: 'Error: ' + err.message, _id: Date.now() + 2 }]);
    } finally {
      setStreaming(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  return (
    <DashboardLayout title="Study Assistant" subtitle="AI-powered study partner, mentor, and interview coach">
      <div className="chat-layout">
        <div className="chat-sidebar">
          <div className="chat-new-section">
            <select className="form-input" value={kind} onChange={e => setKind(e.target.value)}>
              {Object.entries(KIND_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <button className="btn btn-primary w-full btn-sm" onClick={createSession}>New Chat</button>
          </div>
          <div className="chat-sessions-list">
            {sessions.map(s => (
              <button key={s._id} className={`chat-session-item${activeSession?._id === s._id ? ' active' : ''}`} onClick={() => loadSession(s)}>
                <span className="chat-session-kind">{KIND_LABELS[s.kind] || s.kind}</span>
                <span className="chat-session-title">{s.title}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="chat-main">
          {activeSession ? (
            <>
              <div className="chat-header">
                <span className="chat-header-kind">{KIND_LABELS[activeSession.kind]}</span>
                <span className="chat-header-title">{activeSession.title}</span>
              </div>

              <div className="chat-messages">
                {messages.length === 0 && (
                  <div className="chat-empty">
                    <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>◉</div>
                    <p>Start the conversation — ask anything!</p>
                  </div>
                )}
                {messages.map(msg => (
                  <div key={msg._id} className={`chat-message ${msg.role}`}>
                    <div className="chat-bubble">
                      {msg.content || (msg.streaming ? <span className="typing-dots"><span /><span /><span /></span> : '')}
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <div className="chat-input-area">
                <textarea
                  className="chat-input"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask anything... (Enter to send, Shift+Enter for newline)"
                  rows={2}
                  disabled={streaming}
                />
                <button className="btn btn-primary chat-send-btn" onClick={sendMessage} disabled={streaming || !input.trim()}>
                  {streaming ? <span className="spinner" style={{ width: 16, height: 16 }} /> : '→'}
                </button>
              </div>
            </>
          ) : (
            <div className="chat-empty-state">
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>◉</div>
              <h3>Pick a chat type and start</h3>
              <p>Choose Study, Mentor, Interview Coach, or Proposal Writer and click New Chat.</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
