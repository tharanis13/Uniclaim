const express = require('express');
const { protect, admin } = require('../middleware/authMiddleware');
const Claim = require('../models/Claim');
const Post = require('../models/Post');
const User = require('../models/User');
const NotificationService = require('../services/notificationService');
const router = express.Router();

// All routes are protected and require admin role
router.use(protect);
router.use(admin);

// @desc    Get admin dashboard stats
// @route   GET /api/admin/dashboard
// @access  Private/Admin
router.get('/dashboard', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalPosts = await Post.countDocuments();
    const totalClaims = await Claim.countDocuments();
    const pendingClaims = await Claim.countDocuments({ status: 'pending' });

    res.json({
      stats: {
        totalUsers,
        totalPosts,
        totalClaims,
        pendingClaims
      }
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Get all pending claims with details
// @route   GET /api/admin/pending-claims
// @access  Private/Admin
router.get('/pending-claims', async (req, res) => {
  try {
    const claims = await Claim.find({ status: 'pending' })
      .populate('post', 'title description location hiddenDetails user')
      .populate('finder', 'name email')
      .populate('owner', 'name email')
      .sort({ createdAt: 1 });

    res.json(claims);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Request more info from both parties
// @route   POST /api/admin/request-more
// @access  Private/Admin
router.post('/request-more', async (req, res) => {
  try {
    const { claimId } = req.body;

    const claim = await Claim.findById(claimId)
      .populate('post')
      .populate('finder');

    if (!claim) {
      return res.status(404).json({ message: 'Claim not found' });
    }

    claim.adminRequestedMoreInfo = true;
    await claim.save();

    // 🔔 PUSH NOTIFICATION: Notify the finder
    await NotificationService.createNotification(
      claim.finder._id,
      'Additional Information Requested 📋',
      `Admin has requested more verification details for your claim on "${claim.post.title}".`,
      'warning',
      '/my-claims'
    );

    // 🔔 PUSH NOTIFICATION: Notify the post owner
    await NotificationService.createNotification(
      claim.post.user,
      'Additional Information Requested 📋',
      `Admin has requested more verification details for the claim on your lost item "${claim.post.title}".`,
      'warning',
      '/my-claims'
    );

    res.json({ 
      message: 'More information requested from both parties',
      claim 
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Verify a claim and unlock chat
// @route   POST /api/admin/verify
// @access  Private/Admin
router.post('/verify', async (req, res) => {
  try {
    const { claimId } = req.body;

    const claim = await Claim.findById(claimId)
      .populate('post')
      .populate('finder');

    if (!claim) {
      return res.status(404).json({ message: 'Claim not found' });
    }

    // Set claim as verified
    claim.status = 'verified';
    claim.chatEnabled = true;
    claim.verifiedAt = new Date();
    claim.processedBy = req.user._id;
    
    // Set the owner (person who lost the item)
    claim.owner = claim.post.user;
    
    await claim.save();

    // Deactivate the post to prevent more claims
    await Post.findByIdAndUpdate(claim.post._id, { isActive: false });

    // 🔔 PUSH NOTIFICATION: Notify the finder (SUCCESS!)
    await NotificationService.createNotification(
      claim.finder._id,
      'Claim Verified! 🎉',
      `Your claim for "${claim.post.title}" has been verified! Chat is now unlocked.`,
      'success',
      `/chat/${claim._id}`
    );

    // 🔔 PUSH NOTIFICATION: Notify the owner (SUCCESS!)
    await NotificationService.createNotification(
      claim.post.user,
      'Claim Verified! 🎉',
      `A claim for your lost item "${claim.post.title}" has been verified! Chat is now unlocked.`,
      'success',
      `/chat/${claim._id}`
    );

    // Populate for response
    await claim.populate('owner', 'name email');
    await claim.populate('finder', 'name email');
    await claim.populate('post', 'title');

    res.json({ 
      message: 'Claim verified! Chat unlocked between finder and owner.',
      claim 
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Reject a claim
// @route   POST /api/admin/reject
// @access  Private/Admin
router.post('/reject', async (req, res) => {
  try {
    const { claimId } = req.body;

    const claim = await Claim.findById(claimId)
      .populate('post')
      .populate('finder');

    if (!claim) {
      return res.status(404).json({ message: 'Claim not found' });
    }

    claim.status = 'rejected';
    claim.rejectedAt = new Date();
    claim.processedBy = req.user._id;
    await claim.save();

    // 🔔 PUSH NOTIFICATION: Notify the finder (REJECTED)
    await NotificationService.createNotification(
      claim.finder._id,
      'Claim Rejected ❌',
      `Your claim for "${claim.post.title}" was rejected by admin. The verification details did not match.`,
      'error',
      '/my-claims'
    );

    // 🔔 PUSH NOTIFICATION: Notify the owner (REJECTED)
    await NotificationService.createNotification(
      claim.post.user,
      'Claim Rejected ❌',
      `The claim on your lost item "${claim.post.title}" was rejected by admin.`,
      'info',
      '/my-claims'
    );

    res.json({ 
      message: 'Claim rejected. Chat remains locked.',
      claim 
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Get all posts
// @route   GET /api/admin/posts
// @access  Private/Admin
router.get('/posts', async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;