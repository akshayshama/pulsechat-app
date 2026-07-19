import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useAuthStore, { API } from '../../store/authStore';
import useChatStore from '../../store/chatStore';
import useSocketStore from '../../store/socketStore';
import RoomItem from './RoomItem';
import ThemeToggle from '../UI/ThemeToggle';

export default function Sidebar() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const connected = useSocketStore((s) => s.connected);
  const {
    rooms, activeRoom, fetchRooms, setActiveRoom,
    onlineUsers, unreadCounts, clearUnread, loadingRooms,
  } = useChatStore();
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  const handleSelectRoom = (room) => {
    setActiveRoom(room);
    clearUnread(room._id);
  };

  return (
    <>
      <div className="w-80 h-full glass rounded-2xl m-2 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-white/[0.06]">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <span className="w-3 h-3 bg-brand-500 rounded-full animate-pulse" />
              PulseChat
            </h1>
            <div className="flex items-center gap-1">
              <ThemeToggle />
              <button
                onClick={logout}
                className="glass-button p-2 rounded-xl transition-colors text-gray-400 hover:text-red-400"
                title="Logout"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <motion.div
              animate={connected ? {
                scale: [1, 1.3, 1],
                boxShadow: [
                  '0 0 0 0 rgba(34,197,94,0.4)',
                  '0 0 0 6px rgba(34,197,94,0)',
                  '0 0 0 0 rgba(34,197,94,0)',
                ],
              } : {
                backgroundColor: 'rgb(239,68,68)',
              }}
              transition={connected ? {
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              } : { duration: 0.3 }}
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: connected ? 'rgb(34,197,94)' : 'rgb(239,68,68)' }}
            />
            <span className="text-white/60">{connected ? 'Connected' : 'Disconnected'}</span>
            <span className="text-white/30 mx-1">|</span>
            <span className="text-white/60 truncate">{user?.displayName || user?.username}</span>
          </div>
        </div>

        {/* Rooms list */}
        <div className="flex-1 overflow-y-auto scrollbar-thin p-2 space-y-1">
          <div className="flex items-center justify-between px-2 py-2">
            <span className="text-xs font-semibold text-white/50 uppercase tracking-wider">Channels</span>
            <button
              onClick={() => setShowCreateModal(true)}
              className="glass-button p-1.5 rounded-lg text-gray-400 hover:text-white transition-colors"
              title="Create or join room"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>

          {loadingRooms ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : rooms.length === 0 ? (
            <div className="text-center py-8 text-white/50 text-sm">
              No conversations yet.<br />
              Create or join a room!
            </div>
          ) : (
            <AnimatePresence>
              {rooms.map((room) => (
                <motion.div
                  key={room._id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ layout: { type: 'spring', stiffness: 300, damping: 30 } }}
                >
                  <RoomItem
                    room={room}
                    isActive={activeRoom?._id === room._id}
                    unread={unreadCounts[room._id] || 0}
                    onClick={() => handleSelectRoom(room)}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>

      {showCreateModal && (
        <CreateRoomModal onClose={() => setShowCreateModal(false)} />
      )}
    </>
  );
}

function CreateRoomModal({ onClose }) {
  const [roomName, setRoomName] = useState('');
  const [roomType, setRoomType] = useState('group');
  const { fetchRooms } = useChatStore();

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await API.post('/rooms', {
        name: roomName,
        type: roomType,
        members: [],
      });
      await fetchRooms();
      onClose();
    } catch (err) {
      console.error('Create room error:', err);
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    try {
      await API.post(`/rooms/${roomName}/join`);
      await fetchRooms();
      onClose();
    } catch (err) {
      console.error('Join room error:', err);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="glass-heavy rounded-2xl p-6 w-full max-w-md mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold mb-4 text-white/90">
          Create or Join a Room
        </h2>
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setRoomType('group')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
              roomType === 'group'
                ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white'
                : 'bg-white/[0.06] text-white/50'
            }`}
          >
            Create Room
          </button>
          <button
            onClick={() => setRoomType('join')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
              roomType === 'join'
                ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white'
                : 'bg-white/[0.06] text-white/50'
            }`}
          >
            Join Room
          </button>
        </div>

        <form onSubmit={roomType === 'join' ? handleJoin : handleCreate}>
          <input
            type="text"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            placeholder={roomType === 'join' ? 'Room ID' : 'Room name'}
            className="w-full px-4 py-2.5 rounded-lg glass-input mb-4"
            required
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-lg glass-button text-white/60 hover:text-white/90 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-600 text-white hover:from-indigo-600 hover:to-violet-700 transition-colors"
            >
              {roomType === 'join' ? 'Join' : 'Create'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
