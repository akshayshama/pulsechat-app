import { motion } from 'framer-motion';

export default function TypingIndicator({ username }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      className="flex items-end gap-2 px-1 py-1.5"
    >
      <div className="bg-panel border border-line rounded-2xl rounded-bl-sm px-3.5 py-2.5 shadow-soft flex items-center gap-1">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-ink-soft animate-typing-dot"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
      {username && (
        <span className="text-[11px] text-ink-soft pb-1">{username} is typing</span>
      )}
    </motion.div>
  );
}
