import { api } from './authService';

export const adminService = {
  async getDashboardStats() {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  async getPendingClaims() {
    const response = await api.get('/admin/pending-claims');
    return response.data;
  },

  async verifyClaim(claimId) {
    const response = await api.post('/admin/verify', { claimId });
    return response.data;
  },

  async rejectClaim(claimId) {
    const response = await api.post('/admin/reject', { claimId });
    return response.data;
  },

  async requestMoreInfo(claimId) {
    const response = await api.post('/admin/request-more', { claimId });
    return response.data;
  },

  async getAllUsers() {
    const response = await api.get('/admin/users');
    return response.data;
  },

  async getAllPosts() {
    const response = await api.get('/admin/posts');
    return response.data;
  }
};