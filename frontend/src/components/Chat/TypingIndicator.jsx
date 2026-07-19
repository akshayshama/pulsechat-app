import { motion, AnimatePresence } from 'framer-motion';

const dotVariants = {
  initial: { y: 0 },
  animate: (i) => ({
    y: [0, -6, 0],
    transition: {
      duration: 0.6,
      repeat: Infinity,
      repeatDelay: 0.15,
      delay: i * 0.15,
      ease: 'easeInOut',
    },
  }),
};

export default function TypingIndicator({ usernames }) {
  const names = Object.values(usernames || {}).map((u) => u.username);
  const now = Date.now();
  const recent = Object.entries(usernames || {}).filter(
    ([, v]) => now - v.timestamp < 4000
  );
  const hasTyping = recent.length > 0;

  if (!hasTyping) return null;

  const label = names.length === 1
    ? `${names[0]} is typing`
    : `${names.join(', ')} are typing`;

  return (
    <AnimatePresence>
      <motion.div
        key="typing-indicator"
        initial={{ opacity: 0, y: 10, height: 0 }}
        animate={{ opacity: 1, y: 0, height: 'auto' }}
        exit={{ opacity: 0, y: -10, height: 0 }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        className="flex items-center gap-2 glass rounded-2xl px-4 py-2 text-sm text-white/60 mx-2 overflow-hidden"
      >
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              custom={i}
              variants={dotVariants}
              initial="initial"
              animate="animate"
              className="w-1.5 h-1.5 bg-white/40 rounded-full block"
            />
          ))}
        </div>
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
        >
          {label}...
        </motion.span>
      </motion.div>
    </AnimatePresence>
  );
}
