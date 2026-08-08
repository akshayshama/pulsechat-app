import socket from './socket';
import api from './axios';

/**
 * Sends a message over the socket (primary) with a REST fallback when the
 * socket is disconnected. Resolves with the persisted message.
 */
export const sendMessage = ({ conversationId, content = '', image = '' }) => {
  return new Promise((resolve, reject) => {
    if (socket.connected) {
      socket.emit('message:send', { conversationId, content, image }, (res) => {
        if (res?.success) resolve(res.message);
        else reject(new Error(res?.error || 'Failed to send message'));
      });
    } else {
      api
        .post(`/conversations/${conversationId}/messages`, { content, image })
        .then(({ data }) => resolve(data.message))
        .catch((err) => reject(new Error(err.response?.data?.message || 'Failed to send message')));
    }
  });
};

export const markRead = (conversationId, messageIds) => {
  if (socket.connected && conversationId && messageIds.length > 0) {
    socket.emit('message:read', { conversationId, messageIds });
  }
};

export const emitTyping = (conversationId, isTyping) => {
  if (socket.connected && conversationId) {
    socket.emit(isTyping ? 'typing:start' : 'typing:stop', { conversationId });
  }
};

/**
 * Uploads an image and returns a URL (Cloudinary when configured, otherwise a
 * data-URI fallback stored in MongoDB).
 */
export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.url;
};
