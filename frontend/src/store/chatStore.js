import { create } from 'zustand';
import { API } from './authStore';

const useChatStore = create((set, get) => ({
  rooms: [],
  activeRoom: null,
  messages: [],
  typingUsers: {},
  onlineUsers: {},
  unreadCounts: {},
  loadingRooms: false,
  loadingMessages: false,
  messagesPage: 1,
  messagesTotal: 0,
  hasMoreMessages: true,

  fetchRooms: async () => {
    set({ loadingRooms: true });
    try {
      const { data } = await API.get('/rooms');
      set({ rooms: data.rooms, loadingRooms: false });
    } catch (err) {
      set({ loadingRooms: false });
    }
  },

  setActiveRoom: async (room) => {
    set({ activeRoom: room, messages: [], messagesPage: 1, hasMoreMessages: true });
    if (room) {
      get().fetchMessages(room._id, 1, true);
    }
  },

  fetchMessages: async (roomId, page = 1, reset = false) => {
    const state = get();
    if (!reset && !state.hasMoreMessages) return;
    if (state.loadingMessages) return;

    set({ loadingMessages: true });
    try {
      const { data } = await API.get(`/messages/${roomId}?page=${page}&limit=50`);
      set({
        messages: reset ? data.messages : [...data.messages, ...state.messages],
        messagesPage: page,
        messagesTotal: data.total,
        hasMoreMessages: page < data.totalPages,
        loadingMessages: false,
      });
    } catch (err) {
      set({ loadingMessages: false });
    }
  },

  loadMoreMessages: () => {
    const state = get();
    if (state.activeRoom && state.hasMoreMessages && !state.loadingMessages) {
      get().fetchMessages(state.activeRoom._id, state.messagesPage + 1, false);
    }
  },

  addMessage: (message) => {
    const state = get();
    if (state.activeRoom?._id === message.room) {
      const exists = state.messages.some((m) => m._id === message._id);
      if (!exists) {
        set({ messages: [...state.messages, message] });
      }
    }
    set((s) => ({
      rooms: s.rooms.map((r) =>
        r._id === message.room
          ? {
              ...r,
              lastMessage: {
                content: message.content.slice(0, 100),
                sender: message.sender,
                timestamp: message.createdAt,
              },
            }
          : r
      ),
    }));
  },

  updateMessageStatus: (payload) => {
    const { messageId, messageIds, status } = payload;
    const ids = messageIds || [messageId];
    set((s) => ({
      messages: s.messages.map((m) =>
        ids.includes(m._id) ? { ...m, status } : m
      ),
    }));
  },

  setTyping: (userId, username, isTyping) => {
    set((s) => ({
      typingUsers: isTyping
        ? { ...s.typingUsers, [userId]: { username, timestamp: Date.now() } }
        : Object.fromEntries(
            Object.entries(s.typingUsers).filter(([key]) => key !== userId)
          ),
    }));
  },

  setOnline: (userId, status) => {
    set((s) => ({
      onlineUsers: { ...s.onlineUsers, [userId]: status },
    }));
  },

  updateRoomPresence: (userId, status) => {
    set((s) => ({
      onlineUsers: { ...s.onlineUsers, [userId]: status },
    }));
  },

  addRoom: (room) => {
    set((s) => ({ rooms: [room, ...s.rooms] }));
  },

  incrementUnread: (roomId) => {
    set((s) => ({
      unreadCounts: {
        ...s.unreadCounts,
        [roomId]: (s.unreadCounts[roomId] || 0) + 1,
      },
    }));
  },

  clearUnread: (roomId) => {
    set((s) => ({
      unreadCounts: Object.fromEntries(
        Object.entries(s.unreadCounts).filter(([key]) => key !== roomId)
      ),
    }));
  },
}));

export default useChatStore;
