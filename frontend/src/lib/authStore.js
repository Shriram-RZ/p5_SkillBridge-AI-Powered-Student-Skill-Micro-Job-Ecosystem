import { create } from 'zustand';
import { api } from './api';

const useAuthStore = create((set, get) => ({
  user: null,
  loading: true,
  error: null,

  bootstrap: async () => {
    const token = localStorage.getItem('sb_token');
    if (!token) return set({ loading: false });
    try {
      const data = await api.get('/api/v1/auth/me');
      set({ user: data, loading: false });
    } catch {
      localStorage.removeItem('sb_token');
      set({ user: null, loading: false });
    }
  },

  login: async (email, password) => {
    set({ error: null });
    const data = await api.post('/api/v1/auth/login', { email, password });
    if (data.tokens?.accessToken) localStorage.setItem('sb_token', data.tokens.accessToken);
    set({ user: data.user });
    return data;
  },

  signup: async (email, password, fullName, role) => {
    set({ error: null });
    const data = await api.post('/api/v1/auth/signup', { email, password, fullName, role });
    if (data.tokens?.accessToken) localStorage.setItem('sb_token', data.tokens.accessToken);
    set({ user: data.user });
    return data;
  },

  logout: async () => {
    try { await api.post('/api/v1/auth/logout', {}); } catch {}
    localStorage.removeItem('sb_token');
    set({ user: null });
  },

  setUser: (user) => set({ user }),
}));

export default useAuthStore;
