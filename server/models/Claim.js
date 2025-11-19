const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema({
  // The lost post being claimed
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: true
  },
  // User who found the item (claimant)
  finder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // User who lost the item (post owner) - set when admin verifies
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  // 🔒 Finder's response to hidden details
  finderHiddenResponse: {
    type: String,
    required: [true, 'Please provide verification details'],
    trim: true,
    maxlength: 500
  },
  // 🔒 Owner's additional response (if admin requests more info)
  claimantHiddenResponse: {
    type: String,
    trim: true,
    maxlength: 500
  },
  status: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending'
  },
  // Chat between finder and owner (only unlocked when verified)
  chatEnabled: {
    type: Boolean,
    default: false
  },
  // Admin can request more info from both parties
  adminRequestedMoreInfo: {
    type: Boolean,
    default: false
  },
  // Track when admin makes decisions
  verifiedAt: {
    type: Date
  },
  rejectedAt: {
    type: Date
  },
  // Admin who processed the claim
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Claim', claimSchema);