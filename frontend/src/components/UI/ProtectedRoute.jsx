import { Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import useAuthStore from '../../store/authStore';

export default function ProtectedRoute({ children }) {
  const token = useAuthStore((s) => s.token);
  const loadingUser = useAuthStore((s) => s.loadingUser);
  const user = useAuthStore((s) => s.user);

  if (loadingUser) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="h-screen flex items-center justify-center relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #0f0c29 0%, #1a1a3e 30%, #302b63 60%, #1a1a2e 100%)' }}
      >
        <div className="absolute top-1/4 -left-20 w-72 h-72 rounded-full opacity-30 animate-blob" style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.4) 0%, transparent 70%)' }} />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 rounded-full opacity-30 animate-blob-reverse" style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.3) 0%, transparent 70%)' }} />
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
          className="flex flex-col items-center gap-3 relative z-10"
        >
          <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-white/60 text-sm">Loading PulseChat...</span>
        </motion.div>
      </motion.div>
    );
  }

  if (!token || !user) return <Navigate to="/auth" replace />;
  return children;
}
