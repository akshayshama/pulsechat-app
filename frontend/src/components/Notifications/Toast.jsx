import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

let toastId = 0;
let addToastExternal = null;

export function notify({ title, message, onClick }) {
  if (addToastExternal) {
    addToastExternal({ id: ++toastId, title, message, onClick });
  }
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((toast) => {
    setToasts((prev) => [...prev, toast]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== toast.id));
    }, 5000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    addToastExternal = addToast;
    return () => { addToastExternal = null; };
  }, [addToast]);

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
      <AnimatePresence>
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={removeToast} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function ToastItem({ toast, onDismiss }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 120, scale: 0.8 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 120, scale: 0.8 }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      onClick={() => { toast.onClick?.(); onDismiss(toast.id); }}
      className="glass-heavy rounded-2xl p-3 cursor-pointer overflow-hidden relative"
    >
      <div className="font-semibold text-sm text-white/90">{toast.title}</div>
      {toast.message && (
        <div className="text-xs text-white/50 mt-0.5">{toast.message}</div>
      )}
      <motion.div
        initial={{ width: '100%' }}
        animate={{ width: '0%' }}
        transition={{ duration: 5, ease: 'linear' }}
        className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-indigo-500 to-violet-600"
      />
    </motion.div>
  );
}
