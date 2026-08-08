import { useEffect, useRef } from 'react';
import { socket, connectSocket, disconnectSocket } from '../lib/socket';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';

export default function useSocket() {
  const user = useAuthStore((s) => s.user);

  const activeConversationRef = useRef(null);
  const userRef = useRef(user);
  userRef.current = user;

  useEffect(() => {
    const s = useChatStore.getState();
    activeConversationRef.current = s.activeConversation;
    const unsub = useChatStore.subscribe((state) => {
      activeConversationRef.current = state.activeConversation;
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!user) {
      disconnectSocket();
      return undefined;
    }

    connectSocket();
    const isActive = (conversationId) =>
      activeConversationRef.current?._id === conversationId;

    const onConnect = () => {
      useChatStore.getState().fetchConversations();
    };

    const onMessageNew = (message) => {
      const chat = useChatStore.getState();
      const me = userRef.current;
      chat.addMessage(message);

      if (message.sender?._id !== me?._id) {
        if (isActive(message.conversation)) {
          socket.emit('message:read', {
            conversationId: message.conversation,
            messageIds: [message._id],
          });
        } else {
          chat.incrementUnread(message.conversation);
        }
      }
    };

    const onMessageRead = ({ messageIds }) => {
      useChatStore.getState().markMessagesRead(messageIds);
    };

    const onConversationUpdate = (conversation) => {
      useChatStore.getState().updateConversation(conversation);
    };

    const onTyping = ({ userId, username, conversationId, isTyping }) => {
      useChatStore.getState().setTyping(userId, {
        username,
        conversationId,
        isTyping,
      });
    };

    const onPresenceUpdate = ({ userId, online }) => {
      useChatStore.getState().setOnline(userId, online);
    };

    const onPresenceInit = ({ onlineIds }) => {
      useChatStore.getState().setInitialPresence(onlineIds);
    };

    socket.on('connect', onConnect);
    socket.on('message:new', onMessageNew);
    socket.on('message:read', onMessageRead);
    socket.on('conversation:update', onConversationUpdate);
    socket.on('typing:indicator', onTyping);
    socket.on('presence:update', onPresenceUpdate);
    socket.on('presence:init', onPresenceInit);

    return () => {
      socket.off('connect', onConnect);
      socket.off('message:new', onMessageNew);
      socket.off('message:read', onMessageRead);
      socket.off('conversation:update', onConversationUpdate);
      socket.off('typing:indicator', onTyping);
      socket.off('presence:update', onPresenceUpdate);
      socket.off('presence:init', onPresenceInit);
    };
  }, [user]);
}
