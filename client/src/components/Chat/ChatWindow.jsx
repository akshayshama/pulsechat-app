import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import { useChatStore } from '../../store/chatStore';
import { fullName, isSameDay } from '../../lib/utils';
import { markRead } from '../../lib/chat';
import Avatar from '../UI/Avatar';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import TypingIndicator from './TypingIndicator';
import DateSeparator from './DateSeparator';
import { ChatMessagesSkeleton } from '../UI/Skeletons';

export default function ChatWindow({ onOpenSidebar }) {
  const user = useAuthStore((s) => s.user);
  const {
    activeConversation,
    messages,
    loadingMessages,
    typingByUser,
    loadOlderMessages,
    fetchMessages,
  } = useChatStore();

  const containerRef = useRef(null);
  const endRef = useRef(null);
  const prevCount = useRef(0);
  const scrollAnchor = useRef(null);
  const [atBottom, setAtBottom] = useState(true);
  const wasAtBottom = useRef(true);

  // typingByUser entries store username but not userId — reconstruct from state keys
  const typingEntry = activeConversation
    ? Object.entries(typingByUser).find(
        ([uid, info]) =>
          info.conversationId === activeConversation._id && uid !== user?._id
      )
    : null;
  const typingUsername = typingEntry?.[1]?.username;

  const scrollToBottom = useCallback((behavior = 'auto') => {
    requestAnimationFrame(() => {
      endRef.current?.scrollIntoView({ behavior });
    });
  }, []);

  const onScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;

    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distFromBottom < 120;
    wasAtBottom.current = nearBottom;
    setAtBottom(nearBottom);

    if (el.scrollTop < 60) {
      scrollAnchor.current = el.scrollHeight;
      loadOlderMessages();
    }
  }, [loadOlderMessages]);

  // Jump to bottom when switching conversations
  useEffect(() => {
    scrollToBottom();
    setAtBottom(true);
    wasAtBottom.current = true;
  }, [activeConversation?._id, scrollToBottom]);

  // Fetch history when opening a conversation that isn't cached
  useEffect(() => {
    if (!activeConversation) return;
    const cached = useChatStore.getState().messagesByConversation[activeConversation._id];
    if (!cached || cached.length === 0) {
      fetchMessages(activeConversation._id, { reset: true });
    }
  }, [activeConversation, fetchMessages]);

  // Preserve scroll position after older messages are prepended
  useEffect(() => {
    if (loadingMessages || scrollAnchor.current == null) return;
    const el = containerRef.current;
    if (el) el.scrollTop = el.scrollHeight - scrollAnchor.current;
    scrollAnchor.current = null;
  }, [loadingMessages]);

  // Auto-scroll on new messages (only if we were already at the bottom)
  useEffect(() => {
    if (messages.length > prevCount.current) {
      if (wasAtBottom.current) scrollToBottom('smooth');
    }
    prevCount.current = messages.length;
  }, [messages.length, scrollToBottom]);

  // Mark incoming messages as read on the server
  useEffect(() => {
    if (!activeConversation || !user || messages.length === 0) return;
    const unreadIds = messages
      .filter((m) => m.sender?._id !== user._id && m.status !== 'read')
      .map((m) => m._id);
    if (unreadIds.length > 0) markRead(activeConversation._id, unreadIds);
  }, [activeConversation, messages, user]);

  if (!activeConversation) {
    return (
      <div className="flex-1 flex flex-col min-w-0 h-full">
        <div className="flex items-center px-3 sm:px-4 py-3 border-b border-line bg-panel">
          {onOpenSidebar && (
            <button
              onClick={onOpenSidebar}
              className="md:hidden w-9 h-9 rounded-xl border border-line bg-panel text-ink-soft hover:text-ink flex items-center justify-center flex-shrink-0"
              title="Open sidebar"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          )}
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center px-6">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-panel border border-line flex items-center justify-center shadow-soft">
              <svg className="w-8 h-8 text-ink-soft" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.86 9.86 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h2 className="text-lg font-semibold">Welcome to PulseChat</h2>
            <p className="text-sm text-ink-soft mt-1">Select a conversation to start messaging</p>
          </div>
        </div>
      </div>
    );
  }

  const other = activeConversation.otherUser;

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-3 sm:px-4 py-3 border-b border-line bg-panel">
        {onOpenSidebar && (
          <button
            onClick={onOpenSidebar}
            className="md:hidden w-9 h-9 rounded-xl border border-line bg-panel text-ink-soft hover:text-ink flex items-center justify-center flex-shrink-0"
            title="Open sidebar"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        )}
        <Avatar user={other} showOnline />
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm truncate">{fullName(other)}</p>
          <AnimatePresence mode="wait">
            {typingUsername ? (
              <motion.p
                key="typing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-xs text-brand-600 dark:text-brand-400"
              >
                typing…
              </motion.p>
            ) : (
              <motion.p
                key="status"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={`text-xs ${other.online ? 'text-emerald-600 dark:text-emerald-400' : 'text-ink-soft'}`}
              >
                {other.online ? 'Online' : 'Offline'}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
        <span
          className={`chip ${other.online ? 'text-emerald-600 dark:text-emerald-400' : ''}`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${other.online ? 'bg-emerald-500' : 'bg-ink-soft/50'}`}
          />
          {other.online ? 'Active now' : 'Away'}
        </span>
      </div>

      {/* Messages */}
      <div
        ref={containerRef}
        onScroll={onScroll}
        className="flex-1 overflow-y-auto scrollbar-thin px-3 sm:px-6 py-4"
      >
        {loadingMessages && messages.length === 0 ? (
          <ChatMessagesSkeleton />
        ) : messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-6">
            <div className="w-14 h-14 rounded-2xl bg-panel border border-line flex items-center justify-center mb-3">
              <svg className="w-7 h-7 text-ink-soft" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.86 9.86 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <p className="font-medium">No messages yet</p>
            <p className="text-sm text-ink-soft mt-1">Say hello to {fullName(other)}!</p>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto">
            {messages.map((msg, idx) => {
              const showDate =
                idx === 0 || !isSameDay(msg.createdAt, messages[idx - 1].createdAt);
              return (
                <div key={msg._id}>
                  {showDate && <DateSeparator date={msg.createdAt} />}
                  <MessageBubble message={msg} isOwn={msg.sender?._id === user?._id} />
                </div>
              );
            })}
            <AnimatePresence>
              {typingUsername && <TypingIndicator username={typingUsername} />}
            </AnimatePresence>
            <div ref={endRef} />
          </div>
        )}
      </div>

      {/* Jump to bottom */}
      <AnimatePresence>
        {!atBottom && messages.length > 0 && (
          <motion.button
            initial={{ opacity: 0, y: 16, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.8 }}
            onClick={() => {
              setAtBottom(true);
              wasAtBottom.current = true;
              scrollToBottom('smooth');
            }}
            className="absolute bottom-20 right-4 sm:right-8 z-10 w-10 h-10 rounded-full bg-brand-600 text-white shadow-lift hover:bg-brand-700 flex items-center justify-center"
            title="Jump to latest"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </motion.button>
        )}
      </AnimatePresence>

      <MessageInput conversationId={activeConversation._id} />
    </div>
  );
}
