import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const sentIconPath = 'M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z';
const deliveredIconPath = 'M11.78 4.22a.75.75 0 010 1.06l-5.5 5.5a.75.75 0 01-1.06 0l-2.5-2.5a.75.75 0 011.06-1.06L5.75 9.19l4.97-4.97a.75.75 0 011.06 0z M13.78 4.22a.75.75 0 010 1.06l-5.5 5.5a.75.75 0 01-1.06 0l-2.5-2.5a.75.75 0 011.06-1.06L5.75 9.19l4.97-4.97a.75.75 0 011.06 0z';

function AnimatedStatusIcon({ status }) {
  const isRead = status === 'read';
  const iconColor = isRead ? '#60a5fa' : undefined;

  return (
    <AnimatePresence mode="wait">
      <motion.svg
        key={status}
        className="w-3.5 h-3.5"
        viewBox="0 0 16 16"
        fill={iconColor || 'currentColor'}
        initial={{ opacity: 0, scale: 0.5, rotate: -20 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        exit={{ opacity: 0, scale: 0.5, rotate: 20 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
      >
        {status === 'sent' ? (
          <path d={sentIconPath} />
        ) : (
          <>
            <path d="M11.78 4.22a.75.75 0 010 1.06l-5.5 5.5a.75.75 0 01-1.06 0l-2.5-2.5a.75.75 0 011.06-1.06L5.75 9.19l4.97-4.97a.75.75 0 011.06 0z" />
            <motion.path
              d="M13.78 4.22a.75.75 0 010 1.06l-5.5 5.5a.75.75 0 01-1.06 0l-2.5-2.5a.75.75 0 011.06-1.06L5.75 9.19l4.97-4.97a.75.75 0 011.06 0z"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.1 }}
            />
          </>
        )}
      </motion.svg>
    </AnimatePresence>
  );
}

export default function MessageBubble({ message, isOwn, showSender }) {
  const [showTime, setShowTime] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 30, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
      transition={{
        type: 'spring',
        stiffness: isOwn ? 400 : 300,
        damping: isOwn ? 28 : 24,
        mass: 0.8,
      }}
      className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-2`}
    >
      <motion.div
        layout
        className="max-w-[75%]"
        initial={{ x: isOwn ? 40 : -40 }}
        animate={{ x: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      >
        {showSender && !isOwn && (
          <div className="text-xs text-white/50 mb-1 ml-1">
            {message.sender?.displayName || message.sender?.username}
          </div>
        )}
        <div
          onClick={() => setShowTime((t) => !t)}
          className={`relative px-3 py-2 rounded-2xl cursor-default ${
            isOwn
              ? 'glass bg-gradient-to-br from-indigo-500/20 to-violet-600/20 text-white/90 rounded-br-md'
              : 'glass text-white/80 rounded-bl-md'
          }`}
        >
          <div className="text-sm break-words whitespace-pre-wrap">{message.content}</div>
          <div className={`flex items-center gap-1 mt-0.5 ${isOwn ? 'justify-end' : 'justify-start'}`}>
            {showTime && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-[10px] opacity-60"
              >
                {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </motion.span>
            )}
            {isOwn && (
              <motion.span
                className={isOwn ? 'opacity-60' : ''}
                animate={message.status === 'read' ? { opacity: 1 } : { opacity: 0.6 }}
              >
                <AnimatedStatusIcon status={message.status || 'sent'} />
              </motion.span>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
