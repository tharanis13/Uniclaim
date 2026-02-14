import { api } from './authService';
import io from 'socket.io-client';

let socket = null;

export const chatService = {
  // REST API methods
  async getMessages(claimId) {
    const response = await api.get(`/chat/${claimId}/messages`);
    return response.data;
  },

  async sendMessage(claimId, message) {
    const response = await api.post(`/chat/${claimId}/messages`, { message });
    return response.data;
  },

  // Socket.IO methods
  connect() {
    if (!socket) {
      const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
      socket = io(SOCKET_URL);
    }

    return socket;
  },

  disconnect() {
    if (socket) {
      socket.disconnect();
      socket = null;
    }
  },

  joinClaimRoom(claimId) {
    if (socket) {
      socket.emit('join-claim', claimId);
    }
  },

  leaveClaimRoom(claimId) {
    if (socket) {
      socket.emit('leave-claim', claimId);
    }
  },

  sendMessageSocket(claimId, messageData) {
    if (socket) {
      socket.emit('send-message', {
        claimId,
        message: messageData
      });
    }
  },

  onMessageReceived(callback) {
    if (socket) {
      socket.on('new-message', callback);
    }
  },

  onMessageError(callback) {
    if (socket) {
      socket.on('message-error', callback);
    }
  },

  removeListeners() {
    if (socket) {
      socket.off('new-message');
      socket.off('message-error');
    }
  }
};