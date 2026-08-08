import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import useAuthStore from '../store/authStore';
import LoginForm from '../components/Auth/LoginForm';
import SignupForm from '../components/Auth/SignupForm';
import ThemeToggle from '../components/UI/ThemeToggle';

const heroVariants = {
  hidden: { opacity: 0, y: 30 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut', delay: i * 0.12 },
  }),
};

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const token = useAuthStore((s) => s.token);

  if (token) return <Navigate to="/chat" replace />;

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #0f0c29 0%, #1a1a3e 30%, #302b63 60%, #1a1a2e 100%)' }}
    >
      {/* Floating blobs */}
      <div className="absolute top-1/4 -left-20 w-72 h-72 rounded-full opacity-30 animate-blob" style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.4) 0%, transparent 70%)' }} />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 rounded-full opacity-30 animate-blob-reverse" style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.3) 0%, transparent 70%)' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full opacity-20 animate-float" style={{ background: 'radial-gradient(circle, rgba(79,70,229,0.3) 0%, transparent 70%)' }} />
      <div className="absolute -bottom-32 left-1/3 w-96 h-96 rounded-full opacity-15 animate-blob" style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.3) 0%, transparent 70%)' }} />

      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-5xl grid md:grid-cols-2 gap-10 md:gap-14 items-center relative z-10 py-10">
        {/* Hero section */}
        <div className="text-center md:text-left">
          <motion.div
            initial="hidden"
            animate="show"
            custom={0}
            variants={heroVariants}
            className="flex items-center justify-center md:justify-start gap-3 mb-6"
          >
            <div className="w-12 h-12 rounded-2xl glass-orb gradient-border flex items-center justify-center shrink-0">
              <svg className="w-6 h-6 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.86 9.86 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight">PulseChat</h1>
          </motion.div>

          <motion.h2
            initial="hidden"
            animate="show"
            custom={1}
            variants={heroVariants}
            className="text-3xl sm:text-4xl font-bold text-white leading-tight mb-3"
          >
            Real-time chat,
            <br />
            <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
              reimagined.
            </span>
          </motion.h2>

          <motion.p
            initial="hidden"
            animate="show"
            custom={2}
            variants={heroVariants}
            className="text-white/60 text-base sm:text-lg mb-8 max-w-md mx-auto md:mx-0"
          >
            Private rooms, live presence, typing indicators, and read receipts — all wrapped in liquid glass.
          </motion.p>

          <motion.div
            initial="hidden"
            animate="show"
            custom={3}
            variants={heroVariants}
            className="flex items-center justify-center md:justify-start gap-3"
          >
            <button
              onClick={() => setIsLogin(false)}
              className="glass-button px-6 py-3 rounded-xl text-white/90 font-medium hover:text-white transition-all duration-200"
            >
              Sign Up
            </button>
            <button
              onClick={() => setIsLogin(true)}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white font-medium shadow-lg shadow-indigo-500/25 transition-all duration-200"
            >
              Log In
            </button>
          </motion.div>

          <motion.div
            initial="hidden"
            animate="show"
            custom={4}
            variants={heroVariants}
            className="mt-8 flex items-center justify-center md:justify-start gap-4 text-white/40 text-sm"
          >
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/80" /> Live presence
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-400/80" /> Typing indicators
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-400/80" /> Read receipts
            </span>
          </motion.div>
        </div>

        {/* Form card */}
        <motion.div
          initial="hidden"
          animate="show"
          custom={1}
          variants={heroVariants}
          className="w-full max-w-md mx-auto glass-heavy glass-glow p-8 rounded-3xl relative z-10"
        >
          {isLogin ? (
            <LoginForm onSwitch={() => setIsLogin(false)} />
          ) : (
            <SignupForm onSwitch={() => setIsLogin(true)} />
          )}
        </motion.div>
      </div>
    </div>
  );
}
