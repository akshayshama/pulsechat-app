import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';
import { setUnauthorizedHandler } from './lib/axios';
import { useAuthStore } from './store/authStore';
import { useThemeStore } from './store/themeStore';

setUnauthorizedHandler(() => useAuthStore.getState().clearSession());
useThemeStore.getState().init();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: 'rgb(var(--panel))',
            color: 'rgb(var(--ink))',
            border: '1px solid rgb(var(--line))',
            borderRadius: '12px',
            boxShadow: '0 8px 30px -6px rgb(0 0 0 / 0.15)',
            fontSize: '14px',
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
);
