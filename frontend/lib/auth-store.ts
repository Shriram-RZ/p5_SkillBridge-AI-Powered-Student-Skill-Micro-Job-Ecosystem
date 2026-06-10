"use client";

import { create } from "zustand";

import { api, ApiError, getToken, setToken } from "@/lib/api";
import type { AuthResponse, User } from "@/lib/types";

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  ready: boolean;

  bootstrap: () => Promise<void>;
  login: (email: string, password: string) => Promise<User>;
  signup: (input: { email: string; password: string; full_name: string; role?: string }) => Promise<User>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<{ message: string; reset_token?: string }>;
  resetPassword: (token: string, password: string) => Promise<void>;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  loading: false,
  error: null,
  ready: false,

  async bootstrap() {
    if (!getToken()) {
      set({ user: null, ready: true });
      return;
    }
    try {
      const user = await api<User>("/api/v1/auth/me");
      set({ user, ready: true });
    } catch {
      set({ user: null, ready: true });
    }
  },

  async login(email, password) {
    set({ loading: true, error: null });
    try {
      const res = await api<AuthResponse>("/api/v1/auth/login", {
        method: "POST",
        json: { email, password },
      });
      setToken(res.tokens.access_token);
      set({ user: res.user, loading: false });
      return res.user;
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : "Login failed";
      set({ error: msg, loading: false });
      throw e;
    }
  },

  async signup(input) {
    set({ loading: true, error: null });
    try {
      const res = await api<AuthResponse>("/api/v1/auth/signup", {
        method: "POST",
        json: input,
      });
      setToken(res.tokens.access_token);
      set({ user: res.user, loading: false });
      return res.user;
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : "Signup failed";
      set({ error: msg, loading: false });
      throw e;
    }
  },

  async logout() {
    try {
      await api("/api/v1/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    setToken(null);
    set({ user: null });
  },

  async forgotPassword(email) {
    return api<{ message: string; reset_token?: string }>("/api/v1/auth/forgot-password", {
      method: "POST",
      json: { email },
    });
  },

  async resetPassword(token, password) {
    await api("/api/v1/auth/reset-password", {
      method: "POST",
      json: { token, password },
    });
  },
}));
