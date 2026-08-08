import { useState } from 'react';
import { motion } from 'framer-motion';
import useAuthStore from '../../store/authStore';

export default function SignupForm({ onSwitch }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { signup, loading, error, clearError } = useAuthStore();
  const [shakeKey, setShakeKey] = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await signup({ username, email, password });
    if (ok) window.location.href = '/chat';
    else setShakeKey((k) => k + 1);
  };

  return (
    <motion.form
      key={shakeKey}
      initial={{ opacity: 0, y: 20 }}
      animate={error ? { x: [0, -4, 4, -4, 4, 0] } : { opacity: 1, y: 0 }}
      transition={error ? { duration: 0.3 } : { duration: 0.3 }}
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold text-brand-500">PulseChat</h1>
        <p className="text-white/50 mt-1">Create your account</p>
      </div>

      {error && (
        <div className="bg-red-500/10 text-red-400 text-sm p-3 rounded-lg">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-white/70 mb-1">Username</label>
        <input
          type="text"
          value={username}
          onChange={(e) => { setUsername(e.target.value); clearError(); }}
          className="w-full px-4 py-2.5 rounded-lg glass-input transition-all"
          placeholder="alice"
          required
          minLength={3}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-white/70 mb-1">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); clearError(); }}
          className="w-full px-4 py-2.5 rounded-lg glass-input transition-all"
          placeholder="you@example.com"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-white/70 mb-1">Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => { setPassword(e.target.value); clearError(); }}
          className="w-full px-4 py-2.5 rounded-lg glass-input transition-all"
          placeholder="••••••••"
          required
          minLength={6}
        />
      </div>

      <motion.button
        type="submit"
        disabled={loading}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full py-3 bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/25 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Creating account...' : 'Create Account'}
      </motion.button>

      <p className="text-center text-sm text-white/50">
        Already have an account?{' '}
        <button type="button" onClick={onSwitch} className="text-indigo-400 hover:underline font-medium">
          Sign in
        </button>
      </p>
    </motion.form>
  );
}
