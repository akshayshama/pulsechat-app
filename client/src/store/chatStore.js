import { create } from 'zustand';
import api from '../lib/axios';

const upsertConversation = (conversations, updated) => {
  const without = conversations.filter((c) => c._id !== updated._id);
  return [updated, ...without].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
};

export const useChatStore = create((set, get) => ({
  conversations: [],
  activeConversation: null,
  messages: [],
  messagesByConversation: {},
  typingByUser: {},
  onlineUsers: {},
  unreadByConversation: {},
  loadingConversations: true,
  loadingMessages: false,
  hasMoreMessages: true,

  fetchConversations: async () => {
    set({ loadingConversations: true });
    try {
      const { data } = await api.get('/conversations');
      set({ conversations: data.conversations, loadingConversations: false });
    } catch {
      set({ loadingConversations: false });
    }
  },

  startConversation: async (participantId) => {
    const existing = get().conversations.find((c) => c.otherUser._id === participantId);
    if (existing) {
      get().setActiveConversation(existing);
      return existing;
    }
    const { data } = await api.post('/conversations', { participantId });
    const conversation = data.conversation;
    set((s) => ({
      conversations: upsertConversation(s.conversations, conversation),
    }));
    get().setActiveConversation(conversation);
    return conversation;
  },

  setActiveConversation: (conversation) => {
    const cached = get().messagesByConversation[conversation._id];
    set({
      activeConversation: conversation,
      messages: cached || [],
      hasMoreMessages: true,
      loadingMessages: false,
    });
    get().clearUnread(conversation._id);
  },

  fetchMessages: async (conversationId, { reset = false } = {}) => {
    const state = get();
    if (!reset && !state.hasMoreMessages) return;
    if (state.loadingMessages) return;

    set({ loadingMessages: true });
    try {
      const before = reset ? undefined : state.messages[0]?._id;
      const { data } = await api.get(`/conversations/${conversationId}/messages`, {
        params: { limit: 50, ...(before ? { before } : {}) },
      });

      set((s) => {
        const older = s.messagesByConversation[conversationId] || [];
        const merged = [...data.messages, ...(reset ? [] : older)];
        const deduped = [...new Map(merged.map((m) => [m._id, m])).values()];
        return {
          messagesByConversation: {
            ...s.messagesByConversation,
            [conversationId]: deduped,
          },
          messages: s.activeConversation?._id === conversationId ? deduped : s.messages,
          hasMoreMessages: data.hasMore,
          loadingMessages: false,
        };
      });
    } catch {
      set({ loadingMessages: false });
    }
  },

  loadOlderMessages: () => {
    const { activeConversation, hasMoreMessages, loadingMessages } = get();
    if (!activeConversation || !hasMoreMessages || loadingMessages) return;
    get().fetchMessages(activeConversation._id, { reset: false });
  },

  addMessage: (message) => {
    const s = get();
    const conversationId = message.conversation;
    const existing = s.messagesByConversation[conversationId] || [];
    if (existing.some((m) => m._id === message._id)) return;

    const updated = [...existing, message];
    set({
      messagesByConversation: {
        ...s.messagesByConversation,
        [conversationId]: updated,
      },
      messages: s.activeConversation?._id === conversationId ? updated : s.messages,
    });
  },

  markMessagesRead: (messageIds) => {
    set((s) => {
      const update = (m) => (messageIds.includes(m._id) ? { ...m, status: 'read' } : m);
      const messagesByConversation = {};
      for (const [cid, list] of Object.entries(s.messagesByConversation)) {
        messagesByConversation[cid] = list.map(update);
      }
      return {
        messagesByConversation,
        messages: s.messages.map(update),
      };
    });
  },

  setTyping: (userId, info) => {
    set((s) => {
      const next = { ...s.typingByUser };
      if (info.isTyping) next[userId] = { username: info.username, conversationId: info.conversationId };
      else delete next[userId];
      return { typingByUser: next };
    });
  },

  setOnline: (userId, online) => {
    set((s) => {
      const patch = (otherUser) =>
        otherUser._id === userId ? { ...otherUser, online } : otherUser;
      return {
        onlineUsers: { ...s.onlineUsers, [userId]: online },
        conversations: s.conversations.map((c) =>
          c.otherUser._id === userId ? { ...c, otherUser: patch(c.otherUser) } : c
        ),
        activeConversation:
          s.activeConversation?.otherUser._id === userId
            ? { ...s.activeConversation, otherUser: patch(s.activeConversation.otherUser) }
            : s.activeConversation,
      };
    });
  },

  setInitialPresence: (onlineIds) => {
    const map = {};
    onlineIds.forEach((id) => (map[id] = true));
    set((s) => {
      const patch = (otherUser) => (map[otherUser._id] ? { ...otherUser, online: true } : otherUser);
      return {
        onlineUsers: { ...s.onlineUsers, ...map },
        conversations: s.conversations.map((c) =>
          map[c.otherUser._id] ? { ...c, otherUser: patch(c.otherUser) } : c
        ),
        activeConversation:
          s.activeConversation && map[s.activeConversation.otherUser._id]
            ? { ...s.activeConversation, otherUser: patch(s.activeConversation.otherUser) }
            : s.activeConversation,
      };
    });
  },

  updateConversation: (conversation) => {
    set((s) => ({
      conversations: upsertConversation(s.conversations, conversation),
      activeConversation:
        s.activeConversation?._id === conversation._id ? conversation : s.activeConversation,
    }));
  },

  incrementUnread: (conversationId) => {
    set((s) => ({
      unreadByConversation: {
        ...s.unreadByConversation,
        [conversationId]: (s.unreadByConversation[conversationId] || 0) + 1,
      },
    }));
  },

  clearUnread: (conversationId) => {
    set((s) => {
      const next = { ...s.unreadByConversation };
      delete next[conversationId];
      return { unreadByConversation: next };
    });
  },

  reset: () =>
    set({
      conversations: [],
      activeConversation: null,
      messages: [],
      messagesByConversation: {},
      typingByUser: {},
      onlineUsers: {},
      unreadByConversation: {},
      loadingConversations: true,
      loadingMessages: false,
      hasMoreMessages: true,
    }),
}));
