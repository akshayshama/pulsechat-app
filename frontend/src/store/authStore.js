import { create } from 'zustand';
import axios from 'axios';

const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem('pulsechat-token') || null,
  loading: false,
  loadingUser: true,
  error: null,

  init: async () => {
    const token = localStorage.getItem('pulsechat-token');
    if (!token) {
      set({ loadingUser: false });
      return;
    }
    set({ loadingUser: true });
    try {
      API.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      const { data } = await API.get('/auth/me');
      set({ user: data.user, token, loadingUser: false });
    } catch {
      localStorage.removeItem('pulsechat-token');
      delete API.defaults.headers.common['Authorization'];
      set({ user: null, token: null, loadingUser: false });
    }
  },

  signup: async ({ username, email, password }) => {
    set({ loading: true, error: null });
    try {
      const { data } = await API.post('/auth/signup', { username, email, password });
      localStorage.setItem('pulsechat-token', data.token);
      API.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
      set({ user: data.user, token: data.token, loading: false });
      return true;
    } catch (err) {
      set({ error: err.response?.data?.message || 'Signup failed', loading: false });
      return false;
    }
  },

  login: async ({ email, password }) => {
    set({ loading: true, error: null });
    try {
      const { data } = await API.post('/auth/login', { email, password });
      localStorage.setItem('pulsechat-token', data.token);
      API.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
      set({ user: data.user, token: data.token, loading: false });
      return true;
    } catch (err) {
      set({ error: err.response?.data?.message || 'Login failed', loading: false });
      return false;
    }
  },

  logout: () => {
    localStorage.removeItem('pulsechat-token');
    delete API.defaults.headers.common['Authorization'];
    set({ user: null, token: null });
  },

  clearError: () => set({ error: null }),
}));

export { API };
export default useAuthStore;
