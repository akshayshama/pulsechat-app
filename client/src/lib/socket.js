import { io } from 'socket.io-client';

const URL = import.meta.env.VITE_SOCKET_URL || '/';

export const socket = io(URL, {
  withCredentials: true,
  autoConnect: false,
  transports: ['websocket', 'polling'],
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
});

export const connectSocket = () => socket.connect();
export const disconnectSocket = () => socket.disconnect();

export default socket;
