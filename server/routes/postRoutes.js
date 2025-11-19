const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const Post = require('../models/Post');
const router = express.Router();

// @desc    Create a new post (lost/found)
// @route   POST /api/posts
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { 
      title, 
      description, 
      postType, 
      category, 
      location, 
      images, 
      hiddenDetails 
    } = req.body;

    const post = await Post.create({
      title,
      description,
      postType,
      category,
      location,
      images: images || [],
      hiddenDetails,
      user: req.user._id
    });

    // Populate user details (name, email) but not password
    await post.populate('user', 'name email');
    
    res.status(201).json(post);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Get all posts with search/filter
// @route   GET /api/posts
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { q, type, location, category } = req.query;
    
    // Build filter object
    let filter = { isActive: true };
    
    if (type && ['lost', 'found'].includes(type)) {
      filter.postType = type;
    }
    
    if (location) {
      filter.location = { $regex: location, $options: 'i' };
    }
    
    if (category) {
      filter.category = { $regex: category, $options: 'i' };
    }
    
    // Text search
    let searchFilter = {};
    if (q) {
      searchFilter = { $text: { $search: q } };
    }

    const posts = await Post.find({ ...filter, ...searchFilter })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Get single post
// @route   GET /api/posts/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('user', 'name email');
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.json(post);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Delete a post
// @route   DELETE /api/posts/:id
// @access  Private (owner or admin)
router.delete('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if user owns the post or is admin
    if (post.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    await Post.findByIdAndDelete(req.params.id);
    res.json({ message: 'Post removed' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;