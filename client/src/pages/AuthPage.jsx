import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import LoginForm from '../components/Auth/LoginForm';
import SignupForm from '../components/Auth/SignupForm';
import ThemeToggle from '../components/UI/ThemeToggle';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.05 },
  },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 24 } },
};

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const user = useAuthStore((s) => s.user);

  if (user) return <Navigate to="/chat" replace />;

  return (
    <div className="min-h-screen flex relative overflow-hidden bg-canvas">
      {/* Ambient gradient */}
      <div className="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-brand-500/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-[520px] h-[520px] rounded-full bg-violet-500/20 blur-3xl pointer-events-none" />

      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle />
      </div>

      <div className="relative z-10 w-full max-w-6xl mx-auto grid lg:grid-cols-2 gap-10 lg:gap-16 items-center px-6 py-12">
        {/* Hero */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="hidden lg:block"
        >
          <motion.div variants={item} className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center shadow-lift">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.86 9.86 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold tracking-tight">PulseChat</h1>
          </motion.div>

          <motion.h2
            variants={item}
            className="text-4xl xl:text-5xl font-bold tracking-tight leading-[1.1]"
          >
            Real-time messaging,
            <br />
            <span className="bg-gradient-to-r from-brand-500 to-violet-500 bg-clip-text text-transparent">
              beautifully simple.
            </span>
          </motion.h2>

          <motion.p variants={item} className="mt-5 text-ink-soft max-w-md text-lg">
            Private 1:1 conversations with live typing, read receipts, presence, and image
            sharing — built for speed.
          </motion.p>

          <motion.div variants={item} className="mt-8 flex flex-wrap gap-3">
            {[
              { label: 'Real-time delivery', icon: '⚡' },
              { label: 'Read receipts', icon: '✓✓' },
              { label: 'Online presence', icon: '●' },
              { label: 'End-to-end polished', icon: '✦' },
            ].map((f) => (
              <span key={f.label} className="chip !px-3 !py-1.5 text-xs">
                <span className="text-ink">{f.icon}</span> {f.label}
              </span>
            ))}
          </motion.div>
        </motion.div>

        {/* Form card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="w-full max-w-md mx-auto lg:mx-0"
        >
          <div className="rounded-2xl border border-line bg-panel shadow-lift p-6 sm:p-8">
            {/* Mobile brand */}
            <div className="lg:hidden flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.86 9.86 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <span className="text-xl font-bold tracking-tight">PulseChat</span>
            </div>

            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-panel-2 mb-6">
              {[
                { id: 'login', label: 'Sign in' },
                { id: 'signup', label: 'Sign up' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setMode(t.id)}
                  className={`py-2 rounded-lg text-sm font-medium transition-all ${
                    mode === t.id
                      ? 'bg-panel text-ink shadow-soft'
                      : 'text-ink-soft hover:text-ink'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, x: mode === 'login' ? -16 : 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: mode === 'login' ? 16 : -16 }}
                transition={{ duration: 0.2 }}
              >
                {mode === 'login' ? (
                  <LoginForm onSwitch={() => setMode('signup')} />
                ) : (
                  <SignupForm onSwitch={() => setMode('login')} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <p className="text-center text-xs text-ink-soft mt-4">
            Demo accounts: alice / bob / charlie / dana · password123
          </p>
        </motion.div>
      </div>
    </div>
  );
}
