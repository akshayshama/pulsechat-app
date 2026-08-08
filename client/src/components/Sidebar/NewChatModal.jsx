import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../../lib/axios';
import { useChatStore } from '../../store/chatStore';
import { fullName, errorMessage } from '../../lib/utils';
import Avatar from '../UI/Avatar';
import Modal from '../UI/Modal';

export default function NewChatModal({ open, onClose }) {
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const startConversation = useChatStore((s) => s.startConversation);
  const debounceRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setUsers([]);
    setSearching(true);
    api
      .get('/users')
      .then(({ data }) => setUsers(data.users))
      .catch(() => setUsers([]))
      .finally(() => setSearching(false));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    clearTimeout(debounceRef.current);
    const q = query.trim();
    if (!q) return;
    setSearching(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const { data } = await api.get('/users', { params: { search: q } });
        setUsers(data.users);
      } catch {
        setUsers([]);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(debounceRef.current);
  }, [query, open]);

  const handleSelect = async (user) => {
    setLoading(true);
    try {
      await startConversation(user._id);
      onClose();
    } catch (err) {
      toast.error(errorMessage(err, 'Could not start conversation'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <div className="p-5">
        <h2 className="text-lg font-bold mb-1">New chat</h2>
        <p className="text-sm text-ink-soft mb-4">Start a 1:1 conversation with anyone</p>

        <div className="relative mb-4">
          <svg
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or username…"
            className="input pl-9"
            autoFocus
          />
        </div>

        <div className="max-h-72 overflow-y-auto scrollbar-thin -mx-2 px-2 space-y-1">
          {searching ? (
            <div className="space-y-2 p-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 p-2 animate-pulse">
                  <div className="w-9 h-9 rounded-full bg-panel-2" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 w-1/3 rounded bg-panel-2" />
                    <div className="h-2.5 w-1/2 rounded bg-panel-2" />
                  </div>
                </div>
              ))}
            </div>
          ) : users.length === 0 ? (
            <p className="text-center text-sm text-ink-soft py-8">No users found</p>
          ) : (
            users.map((user, i) => (
              <motion.button
                key={user._id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                disabled={loading}
                onClick={() => handleSelect(user)}
                className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-panel-2 transition-colors text-left"
              >
                <Avatar user={user} showOnline />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{fullName(user)}</p>
                  <p className="text-xs text-ink-soft truncate">@{user.username}{user.phoneNumber ? ` · ${user.phoneNumber}` : ''}</p>
                </div>
                <span className="text-xs font-medium text-brand-600 dark:text-brand-400 flex-shrink-0">Chat</span>
              </motion.button>
            ))
          )}
        </div>
      </div>
    </Modal>
  );
}
