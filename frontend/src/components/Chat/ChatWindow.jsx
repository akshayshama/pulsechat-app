import { useEffect, useRef, useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useAuthStore from '../../store/authStore';
import useChatStore from '../../store/chatStore';
import useSocketStore from '../../store/socketStore';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import TypingIndicator from './TypingIndicator';

const containerVariants = {
  enter: { opacity: 0, x: 40 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -40 },
};

const listVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08 },
  },
};

export default function ChatWindow() {
  const user = useAuthStore((s) => s.user);
  const socket = useSocketStore((s) => s.socket);
  const {
    activeRoom, messages, typingUsers, loadingMessages,
    loadMoreMessages, hasMoreMessages,
  } = useChatStore();
  const messagesEndRef = useRef(null);
  const containerRef = useRef(null);
  const prevMessageCount = useRef(0);
  const [isScrolledUp, setIsScrolledUp] = useState(false);
  const justScrolled = useRef(false);

  const scrollToBottom = useCallback((force = false) => {
    if (force || !isScrolledUp) {
      messagesEndRef.current?.scrollIntoView({ behavior: force ? 'auto' : 'smooth' });
    }
  }, [isScrolledUp]);

  useEffect(() => {
    if (messages.length > prevMessageCount.current) {
      const newMsg = messages[messages.length - 1];
      const isOwn = newMsg?.sender?._id === user?._id;
      if (isOwn) {
        scrollToBottom(true);
        setIsScrolledUp(false);
      } else {
        scrollToBottom(false);
      }
    }
    prevMessageCount.current = messages.length;
  }, [messages.length, scrollToBottom, user?._id, messages]);

  useEffect(() => {
    scrollToBottom(true);
  }, [activeRoom?._id, scrollToBottom]);

  useEffect(() => {
    if (activeRoom && socket && messages.length > 0 && user) {
      const unread = messages.filter(
        (m) => m.sender._id !== user._id && m.status !== 'read'
      );
      if (unread.length > 0) {
        socket.emit('chat:mark-read', {
          roomId: activeRoom._id,
          messageIds: unread.map((m) => m._id),
        });
      }
    }
  }, [activeRoom, socket, messages, user]);

  const handleScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;

    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
    setIsScrolledUp(!atBottom);

    if (el.scrollTop < 50 && hasMoreMessages) {
      const prevScrollHeight = el.scrollHeight;
      loadMoreMessages();
      setTimeout(() => {
        if (containerRef.current) {
          containerRef.current.scrollTop = containerRef.current.scrollHeight - prevScrollHeight - 100;
        }
      }, 100);
    }
  }, [hasMoreMessages, loadMoreMessages]);

  if (!activeRoom) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="flex-1 flex items-center justify-center bg-transparent"
      >
        <div className="text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.1 }}
            className="w-16 h-16 mx-auto mb-4 rounded-full glass-orb flex items-center justify-center"
          >
            <svg className="w-8 h-8 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </motion.div>
          <h2 className="text-xl font-semibold text-white/80">Welcome to PulseChat</h2>
          <p className="text-white/50 mt-1">Select a conversation to start chatting</p>
        </div>
      </motion.div>
    );
  }

  const isGroup = activeRoom.type === 'group';
  const headerTitle = isGroup
    ? activeRoom.name
    : activeRoom.members?.filter((m) => m._id !== user._id).map((m) => m.displayName || m.username).join(', ') || 'Direct Message';

  return (
    <div className="flex-1 flex flex-col bg-transparent">
      <div className="flex items-center gap-3 px-4 py-3 glass rounded-2xl mx-2 mt-2">
        <motion.div
          layout
          className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 ring-2 ring-white/[0.10] flex items-center justify-center text-white font-semibold flex-shrink-0"
        >
          {headerTitle.charAt(0).toUpperCase()}
        </motion.div>
        <div>
          <div className="font-semibold text-white/90">{headerTitle}</div>
          <div className="text-xs text-white/50">
            {activeRoom.members?.length || 0} members
          </div>
        </div>
      </div>

      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto scrollbar-thin p-4 relative"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeRoom._id}
            variants={containerVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="min-h-full flex flex-col justify-end"
          >
            {loadingMessages && messages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : messages.length === 0 ? (
              <div className="flex items-center justify-center h-full text-gray-500 text-sm">
                No messages yet. Say hello!
              </div>
            ) : (
              <motion.div
                variants={listVariants}
                initial="hidden"
                animate="visible"
              >
                {hasMoreMessages && (
                  <div className="text-center py-2">
                    <button
                      onClick={loadMoreMessages}
                      className="text-xs text-brand-500 hover:underline"
                    >
                      Load older messages
                    </button>
                  </div>
                )}
                <AnimatePresence initial={false}>
                  {messages.map((msg, idx) => {
                    const prevMsg = idx > 0 ? messages[idx - 1] : null;
                    const showSender = !prevMsg || prevMsg.sender._id !== msg.sender._id;
                    return (
                      <MessageBubble
                        key={msg._id}
                        message={msg}
                        isOwn={msg.sender._id === user._id}
                        showSender={showSender}
                      />
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            )}

            <TypingIndicator usernames={typingUsers} />
            <div ref={messagesEndRef} />
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {isScrolledUp && (
          <motion.button
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.8 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            onClick={() => { setIsScrolledUp(false); scrollToBottom(true); }}
            className="absolute bottom-20 right-6 z-10 bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white rounded-full p-2 shadow-xl shadow-indigo-500/20"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </motion.button>
        )}
      </AnimatePresence>

      <MessageInput
        socket={socket}
        roomId={activeRoom._id}
        userId={user._id}
      />
    </div>
  );
}
