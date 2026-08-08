import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { useSocketStore } from '../store/socketStore';
import ThemeToggle from '../components/UI/ThemeToggle';

export default function SettingsPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const theme = useThemeStore((s) => s.theme);
  const connected = useSocketStore((s) => s.connected);

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out');
    navigate('/auth', { replace: true });
  };

  return (
    <div className="min-h-screen bg-canvas relative overflow-hidden">
      <div className="absolute -top-32 -left-32 w-[420px] h-[420px] rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />

      <div className="relative max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate('/chat')}
            className="w-9 h-9 rounded-xl border border-line bg-panel text-ink-soft hover:text-ink flex items-center justify-center transition-colors"
            title="Back to chat"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Settings</h1>
            <p className="text-xs text-ink-soft">Appearance and account</p>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-line bg-panel shadow-soft overflow-hidden"
        >
          <div className="divide-y divide-line">
            {/* Appearance */}
            <div className="p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-panel-2 flex items-center justify-center text-ink-soft">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-sm">Appearance</p>
                  <p className="text-xs text-ink-soft">
                    Currently in {theme === 'dark' ? 'dark' : 'light'} mode
                  </p>
                </div>
              </div>
              <ThemeToggle />
            </div>

            {/* Connection */}
            <div className="p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-panel-2 flex items-center justify-center text-ink-soft">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-sm">Realtime connection</p>
                  <p className={`text-xs ${connected ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
                    {connected ? 'Connected to the realtime server' : 'Reconnecting…'}
                  </p>
                </div>
              </div>
              <span className={`w-2.5 h-2.5 rounded-full ${connected ? 'bg-emerald-500' : 'bg-red-500 animate-pulse'}`} />
            </div>

            {/* Account */}
            <div className="p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-panel-2 flex items-center justify-center text-ink-soft">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">Account</p>
                  <p className="text-xs text-ink-soft truncate">{user?.email}</p>
                  <p className="text-xs text-ink-soft truncate">{user?.phoneNumber || 'No phone number'}</p>
                </div>
                <button
                  onClick={() => navigate('/profile')}
                  className="text-xs font-medium text-brand-600 dark:text-brand-400 hover:underline"
                >
                  Edit profile
                </button>
              </div>
            </div>
          </div>

          <div className="p-5 border-t border-line">
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 transition-colors text-sm font-medium"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Log out
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
