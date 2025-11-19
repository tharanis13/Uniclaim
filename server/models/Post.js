const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a title'],
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    trim: true,
    maxlength: 500
  },
  postType: {
    type: String,
    enum: ['lost', 'found'],
    required: true
  },
  category: {
    type: String,
    required: [true, 'Please add a category'],
    trim: true
  },
  location: {
    type: String,
    required: [true, 'Please add a location'],
    trim: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  images: [{
    type: String // We'll store image URLs
  }],
  // 🔒 HIDDEN DETAILS - Only visible to admin and used for verification
  hiddenDetails: {
    type: String,
    required: [true, 'Please add hidden verification details'],
    trim: true,
    maxlength: 500
  },
  // User who created the post
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Create index for search functionality
postSchema.index({ title: 'text', description: 'text', location: 'text', category: 'text' });

module.exports = mongoose.model('Post', postSchema);