import { motion } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import Avatar from '../UI/Avatar';
import { conversationTime, fullName } from '../../lib/utils';

export default function ConversationItem({ conversation, isActive, unread, onClick }) {
  const user = useAuthStore((s) => s.user);
  const other = conversation.otherUser;
  const isOwnLast = conversation.lastMessage?.sender?._id === user?._id;

  const preview = () => {
    const lm = conversation.lastMessage;
    if (!lm?.timestamp) return 'No messages yet';
    if (lm.image && !lm.text) return isOwnLast ? 'You sent a photo' : 'Sent a photo';
    const body = lm.text || (lm.image ? '📷 Photo' : '');
    return isOwnLast ? `You: ${body}` : body;
  };

  return (
    <motion.button
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
      whileHover={{ x: 3 }}
      onClick={onClick}
      className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-3 transition-colors ${
        isActive
          ? 'bg-brand-500/10 ring-1 ring-brand-500/30'
          : 'hover:bg-panel-2'
      }`}
    >
      <Avatar user={other} showOnline />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className={`truncate text-sm font-semibold ${isActive ? 'text-ink' : 'text-ink/90'}`}>
            {fullName(other)}
          </span>
          {conversation.lastMessage?.timestamp && (
            <span className="text-[11px] text-ink-soft flex-shrink-0">
              {conversationTime(conversation.lastMessage.timestamp)}
            </span>
          )}
        </div>
        {other.phoneNumber && (
          <p className="truncate text-[11px] text-ink-soft">{other.phoneNumber}</p>
        )}
        <div className="flex items-center justify-between gap-2">
          <span
            className={`truncate text-xs ${unread > 0 ? 'text-ink font-medium' : 'text-ink-soft'}`}
          >
            {preview()}
          </span>
          {unread > 0 && (
            <motion.span
              key={unread}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="min-w-[20px] h-5 px-1.5 rounded-full bg-brand-600 text-white text-[11px] font-bold flex items-center justify-center flex-shrink-0"
            >
              {unread > 99 ? '99+' : unread}
            </motion.span>
          )}
        </div>
      </div>
    </motion.button>
  );
}
