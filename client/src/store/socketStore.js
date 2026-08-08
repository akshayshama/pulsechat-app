import { create } from 'zustand';
import { socket } from '../lib/socket';

export const useSocketStore = create(() => ({
  connected: socket.connected,
}));

socket.on('connect', () => useSocketStore.setState({ connected: true }));
socket.on('disconnect', () => useSocketStore.setState({ connected: false }));
