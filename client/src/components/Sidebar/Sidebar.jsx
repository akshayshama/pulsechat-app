import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useChatStore } from '../../store/chatStore';
import { fullName } from '../../lib/utils';
import Avatar from '../UI/Avatar';
import ThemeToggle from '../UI/ThemeToggle';
import ConversationItem from './ConversationItem';
import NewChatModal from './NewChatModal';
import { ConversationListSkeleton } from '../UI/Skeletons';

export default function Sidebar({ onNavigateMobile }) {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [newChatOpen, setNewChatOpen] = useState(false);

  const {
    conversations,
    activeConversation,
    setActiveConversation,
    fetchConversations,
    clearUnread,
    loadingConversations,
    unreadByConversation,
  } = useChatStore();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) => fullName(c.otherUser).toLowerCase().includes(q));
  }, [conversations, search]);

  const handleSelect = (conversation) => {
    setActiveConversation(conversation);
    clearUnread(conversation._id);
    onNavigateMobile?.();
  };

  const handleLogout = async () => {
    await logout();
    navigate('/auth', { replace: true });
  };

  const totalUnread = Object.values(unreadByConversation).reduce((a, b) => a + b, 0);

  return (
    <>
      <div className="w-full h-full md:w-80 md:shrink-0 flex flex-col border-r border-line bg-panel">
        {/* Header */}
        <div className="p-4 border-b border-line">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center shadow-soft">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.86 9.86 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <div>
                <h1 className="text-base font-bold leading-tight">PulseChat</h1>
                <p className="text-[11px] text-ink-soft">Real-time messaging</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setNewChatOpen(true)}
                className="w-9 h-9 rounded-xl border border-line bg-panel text-ink-soft hover:text-ink hover:border-brand-500/40 transition-colors flex items-center justify-center"
                title="New chat"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 4v16m8-8H4" />
                </svg>
              </button>
              <ThemeToggle />
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <svg
              className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search conversations…"
              className="input pl-9"
            />
          </div>
        </div>

        {/* Conversation list */}
        <div className="flex-1 overflow-y-auto scrollbar-thin p-2">
          {loadingConversations ? (
            <ConversationListSkeleton />
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-6">
              {search ? (
                <>
                  <p className="text-sm text-ink-soft">No conversations match “{search}”</p>
                  <button
                    onClick={() => setSearch('')}
                    className="mt-2 text-xs font-medium text-brand-600 dark:text-brand-400 hover:underline"
                  >
                    Clear search
                  </button>
                </>
              ) : (
                <>
                  <div className="w-14 h-14 rounded-2xl bg-panel-2 flex items-center justify-center mb-3">
                    <svg className="w-7 h-7 text-ink-soft" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.86 9.86 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </div>
                  <p className="text-sm text-ink-soft">No conversations yet</p>
                  <button
                    onClick={() => setNewChatOpen(true)}
                    className="mt-3 text-sm font-medium text-brand-600 dark:text-brand-400 hover:underline"
                  >
                    Start a new chat
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-1">
              <AnimatePresence initial={false}>
                {filtered.map((conversation) => (
                  <ConversationItem
                    key={conversation._id}
                    conversation={conversation}
                    isActive={activeConversation?._id === conversation._id}
                    unread={unreadByConversation[conversation._id] || 0}
                    onClick={() => handleSelect(conversation)}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-line">
          <div className="flex items-center gap-3 rounded-xl bg-panel-2 px-3 py-2.5">
            <button
              onClick={() => navigate('/profile')}
              className="flex items-center gap-3 flex-1 min-w-0 text-left group"
            >
              <Avatar user={user} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{user?.displayName}</p>
                <p className="text-[11px] text-ink-soft truncate">@{user?.username}</p>
              </div>
            </button>
            <button
              onClick={() => navigate('/settings')}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-soft hover:text-ink hover:bg-panel transition-colors"
              title="Settings"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
            <button
              onClick={handleLogout}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-soft hover:text-red-500 hover:bg-red-500/10 transition-colors"
              title="Log out"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <NewChatModal open={newChatOpen} onClose={() => setNewChatOpen(false)} />
    </>
  );
}
