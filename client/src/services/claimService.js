import { api } from './authService';

export const claimService = {
  async createClaim(postId, finderHiddenResponse) {
    const response = await api.post('/claims', {
      postId,
      finderHiddenResponse
    });
    return response.data;
  },

  async getMyClaims() {
    const response = await api.get('/claims/my');
    return response.data;
  },

  async addClaimantResponse(claimId, claimantHiddenResponse) {
    const response = await api.post('/claims/add-claimant', {
      claimId,
      claimantHiddenResponse
    });
    return response.data;
  }
};