import { motion, AnimatePresence } from 'framer-motion';

export default function RoomItem({ room, isActive, unread, onClick }) {
  const isGroup = room.type === 'group';
  const displayName = isGroup
    ? room.name
    : room.members?.map((m) => m.displayName || m.username).join(', ') || 'Direct Message';
  const lastMsg = room.lastMessage?.content || 'No messages yet';

  return (
    <motion.button
      layout
      whileHover={{ x: 4 }}
      onClick={onClick}
      className={`w-full text-left p-3 rounded-xl transition-colors ${
        isActive
          ? 'gradient-border glass bg-white/[0.12] text-white'
          : 'hover:bg-white/[0.08] text-white/70'
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 ring-2 ring-white/[0.10] flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
          {displayName.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <span className="font-medium truncate">{displayName}</span>
            <AnimatePresence mode="wait">
              {unread > 0 && (
                <motion.span
                  key={unread}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                  className="bg-gradient-to-r from-indigo-500 to-violet-600 text-white text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center"
                >
                  {unread > 99 ? '99+' : unread}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <motion.div
            className="flex items-center gap-2 mt-0.5"
            layout
          >
            <span className="text-xs text-white/50 truncate">{lastMsg}</span>
            {room.lastMessage?.timestamp && (
              <span className="text-xs text-white/40 flex-shrink-0">
                {formatTime(room.lastMessage.timestamp)}
              </span>
            )}
          </motion.div>
        </div>
      </div>
    </motion.button>
  );
}

function formatTime(date) {
  const d = new Date(date);
  const now = new Date();
  const diff = now - d;
  if (diff < 86400000) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  if (diff < 604800000) {
    return d.toLocaleDateString([], { weekday: 'short' });
  }
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}
