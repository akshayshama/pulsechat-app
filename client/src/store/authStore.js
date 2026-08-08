import { create } from 'zustand';
import api from '../lib/axios';
import { disconnectSocket } from '../lib/socket';
import { errorMessage } from '../lib/utils';

export const useAuthStore = create((set) => ({
  user: null,
  initialized: false,
  loading: false,

  fetchMe: async () => {
    try {
      const { data } = await api.get('/auth/me');
      set({ user: data.user, initialized: true });
    } catch {
      set({ user: null, initialized: true });
    }
  },

  signup: async ({ username, email, phoneNumber, password }) => {
    set({ loading: true });
    try {
      const { data } = await api.post('/auth/signup', { username, email, phoneNumber, password });
      set({ user: data.user, loading: false });
      return { ok: true };
    } catch (err) {
      set({ loading: false });
      return { ok: false, error: errorMessage(err, 'Signup failed') };
    }
  },

  login: async ({ email, password }) => {
    set({ loading: true });
    try {
      const { data } = await api.post('/auth/login', { email, password });
      set({ user: data.user, loading: false });
      return { ok: true };
    } catch (err) {
      set({ loading: false });
      return { ok: false, error: errorMessage(err, 'Login failed') };
    }
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      /* token may already be invalid */
    }
    disconnectSocket();
    set({ user: null, initialized: true });
  },

  clearSession: () => {
    disconnectSocket();
    set({ user: null, initialized: true });
  },

  updateProfile: async (updates) => {
    const { data } = await api.put('/users/me', updates);
    set({ user: data.user });
    return data.user;
  },
}));
