import { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuthStore } from '../../store/authStore';

const validate = ({ username, email, phoneNumber, password }) => {
  const errors = {};
  if (!username.trim()) errors.username = 'Username is required';
  else if (!/^[a-z0-9_]{3,20}$/.test(username.trim()))
    errors.username = '3-20 chars, letters, numbers, underscores';
  if (!email.trim()) errors.email = 'Email is required';
  else if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = 'Enter a valid email address';
  if (!phoneNumber.trim()) errors.phoneNumber = 'Phone number is required';
  else if (!/^\+?[0-9\s()-]{7,20}$/.test(phoneNumber.trim()))
    errors.phoneNumber = 'Enter a valid phone number (7-20 digits)';
  if (!password) errors.password = 'Password is required';
  else if (password.length < 6) errors.password = 'At least 6 characters';
  return errors;
};

export default function SignupForm({ onSwitch }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const signup = useAuthStore((s) => s.signup);
  const loading = useAuthStore((s) => s.loading);
  const [shake, setShake] = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate({ username, email, phoneNumber, password });
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      setShake((k) => k + 1);
      return;
    }
    const res = await signup({
      username: username.trim(),
      email: email.trim(),
      phoneNumber: phoneNumber.trim(),
      password,
    });
    if (!res.ok) {
      setShake((k) => k + 1);
      if (/phone/i.test(res.error)) {
        setErrors((er) => ({ ...er, phoneNumber: res.error }));
      } else {
        toast.error(res.error);
      }
    }
  };

  return (
    <motion.form
      key={shake}
      animate={shake ? { x: [0, -6, 6, -6, 6, 0] } : { opacity: 1 }}
      transition={{ duration: 0.35 }}
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4"
    >
      <div className="text-center mb-2">
        <h1 className="text-2xl font-bold tracking-tight">Create your account</h1>
        <p className="text-sm text-ink-soft mt-1">Join PulseChat in seconds</p>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">Username</label>
        <input
          type="text"
          value={username}
          onChange={(e) => {
            setUsername(e.target.value.toLowerCase());
            if (errors.username) setErrors((er) => ({ ...er, username: undefined }));
          }}
          placeholder="alice"
          className={`input ${errors.username ? 'border-red-500 focus:border-red-500 focus:ring-red-500/30' : ''}`}
          autoComplete="username"
        />
        {errors.username && <p className="mt-1 text-xs text-red-500">{errors.username}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((er) => ({ ...er, email: undefined }));
          }}
          placeholder="you@example.com"
          className={`input ${errors.email ? 'border-red-500 focus:border-red-500 focus:ring-red-500/30' : ''}`}
          autoComplete="email"
        />
        {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">Phone number</label>
        <input
          type="tel"
          value={phoneNumber}
          onChange={(e) => {
            setPhoneNumber(e.target.value);
            if (errors.phoneNumber) setErrors((er) => ({ ...er, phoneNumber: undefined }));
          }}
          placeholder="+1 555 0100"
          className={`input ${errors.phoneNumber ? 'border-red-500 focus:border-red-500 focus:ring-red-500/30' : ''}`}
          autoComplete="tel"
        />
        {errors.phoneNumber && <p className="mt-1 text-xs text-red-500">{errors.phoneNumber}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((er) => ({ ...er, password: undefined }));
          }}
          placeholder="••••••••"
          className={`input ${errors.password ? 'border-red-500 focus:border-red-500 focus:ring-red-500/30' : ''}`}
          autoComplete="new-password"
        />
        {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
      </div>

      <motion.button
        type="submit"
        disabled={loading}
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.98 }}
        className="btn-primary w-full py-3 disabled:opacity-60"
      >
        {loading ? 'Creating account…' : 'Create account'}
      </motion.button>

      <p className="text-center text-sm text-ink-soft">
        Already have an account?{' '}
        <button
          type="button"
          onClick={onSwitch}
          className="font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
        >
          Sign in
        </button>
      </p>
    </motion.form>
  );
}
