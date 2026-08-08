import { motion } from 'framer-motion';
import { formatTime } from '../../lib/utils';

const Tick = ({ status }) => {
  const read = status === 'read';
  return (
    <span className={`inline-flex items-center ${read ? 'text-sky-500' : 'text-ink-soft/70'}`}>
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
        <path
          d="M20 6L9 17l-5-5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {status !== 'sent' && (
          <path
            d="M22 9l-7 7-1.5-1.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </span>
  );
};

export default function MessageBubble({ message, isOwn }) {
  const hasImage = Boolean(message.image);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 400, damping: 26 }}
      className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-1.5`}
    >
      <motion.div
        layout
        className={`max-w-[78%] sm:max-w-[68%] flex flex-col ${
          isOwn ? 'items-end' : 'items-start'
        }`}
      >
        {hasImage && (
          <div
            className={`overflow-hidden mb-1 rounded-2xl border border-line shadow-soft ${
              isOwn ? 'rounded-br-sm' : 'rounded-bl-sm'
            }`}
          >
            <img
              src={message.image}
              alt="Shared attachment"
              loading="lazy"
              className="max-h-72 w-auto object-cover"
            />
          </div>
        )}
        {message.content && (
          <div
            className={`px-3.5 py-2 text-sm leading-relaxed break-words whitespace-pre-wrap rounded-2xl shadow-soft ${
              isOwn
                ? 'bg-gradient-to-br from-brand-600 to-violet-600 text-white rounded-br-sm'
                : 'bg-panel border border-line text-ink rounded-bl-sm'
            }`}
          >
            {message.content}
          </div>
        )}
        <div className={`flex items-center gap-1 mt-0.5 px-1 text-[10px] text-ink-soft`}>
          {isOwn && <Tick status={message.status} />}
          <span>{formatTime(message.createdAt)}</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
