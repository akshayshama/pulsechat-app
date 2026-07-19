import { useEffect, useRef } from 'react';
import useAuthStore from '../store/authStore';
import useSocketStore from '../store/socketStore';
import useChatStore from '../store/chatStore';
import { notify } from '../components/Notifications/Toast';

export default function useSocket() {
  const token = useAuthStore((s) => s.token);
  const socket = useSocketStore((s) => s.socket);
  const connect = useSocketStore((s) => s.connect);
  const user = useAuthStore((s) => s.user);
  const addMessage = useChatStore((s) => s.addMessage);
  const updateMessageStatus = useChatStore((s) => s.updateMessageStatus);
  const setTyping = useChatStore((s) => s.setTyping);
  const updateRoomPresence = useChatStore((s) => s.updateRoomPresence);
  const setActiveRoom = useChatStore((s) => s.setActiveRoom);
  const activeRoom = useChatStore((s) => s.activeRoom);
  const fetchRooms = useChatStore((s) => s.fetchRooms);
  const incrementUnread = useChatStore((s) => s.incrementUnread);

  const activeRoomRef = useRef(activeRoom);
  activeRoomRef.current = activeRoom;

  useEffect(() => {
    if (token && !socket) {
      connect(token);
    }
  }, [token, socket, connect]);

  useEffect(() => {
    if (!socket || !user) return;

    const onNewMessage = (message) => {
      addMessage(message);
      if (activeRoomRef.current?._id === message.room) {
        socket.emit('chat:mark-read', {
          roomId: message.room,
          messageIds: [message._id],
        });
      } else {
        incrementUnread(message.room);
        const isFromOther = message.sender?._id !== user._id;
        if (isFromOther) {
          notify({
            title: message.sender?.displayName || 'Unknown',
            message: message.content,
            onClick: () => {
              useChatStore.getState().setActiveRoom(
                useChatStore.getState().rooms.find((r) => r._id === message.room)
              );
            },
          });
        }
      }
    };

    const onMessageStatus = (payload) => {
      updateMessageStatus(payload);
    };

    const onTyping = ({ userId, username, isTyping }) => {
      setTyping(userId, username, isTyping);
    };

    const onPresence = ({ userId, status }) => {
      updateRoomPresence(userId, status);
    };

    const onNotification = ({ roomId, sender, preview }) => {
      if (activeRoomRef.current?._id !== roomId && sender._id !== user._id) {
        notify({
          title: sender.displayName || 'Unknown',
          message: preview,
          onClick: async () => {
            await fetchRooms();
            const room = useChatStore.getState().rooms.find((r) => r._id === roomId);
            if (room) setActiveRoom(room);
          },
        });
      }
    };

    socket.on('chat:new-message', onNewMessage);
    socket.on('chat:message-status', onMessageStatus);
    socket.on('chat:typing-indicator', onTyping);
    socket.on('user:presence', onPresence);
    socket.on('notification:new', onNotification);

    return () => {
      socket.off('chat:new-message', onNewMessage);
      socket.off('chat:message-status', onMessageStatus);
      socket.off('chat:typing-indicator', onTyping);
      socket.off('user:presence', onPresence);
      socket.off('notification:new', onNotification);
    };
  }, [socket, user, addMessage, updateMessageStatus, setTyping, updateRoomPresence, incrementUnread, setActiveRoom, fetchRooms]);

  return socket;
}
