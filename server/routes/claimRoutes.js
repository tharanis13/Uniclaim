const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const Claim = require('../models/Claim');
const Post = require('../models/Post');
const User = require('../models/User');
const NotificationService = require('../services/notificationService');
const router = express.Router();

// @desc    Create a claim on a lost post
// @route   POST /api/claims
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { postId, finderHiddenResponse } = req.body;

    // Check if post exists and is a lost post
    const post = await Post.findById(postId).populate('user');
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.postType !== 'lost') {
      return res.status(400).json({ message: 'Can only claim lost items' });
    }

    // Check if user is not claiming their own post
    if (post.user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot claim your own lost item' });
    }

    // Check if active claim already exists from this user
    const existingClaim = await Claim.findOne({
      post: postId,
      finder: req.user._id,
      status: 'pending'
    });

    if (existingClaim) {
      return res.status(400).json({ message: 'You already have a pending claim on this item' });
    }

    // Create the claim
    const claim = await Claim.create({
      post: postId,
      finder: req.user._id,
      finderHiddenResponse
    });

    // 🔔 PUSH NOTIFICATION: Notify the post owner
    await NotificationService.createNotification(
      post.user._id,
      'New Claim on Your Lost Item! 🎯',
      `${req.user.name} has claimed your lost item: "${post.title}". Admin will verify the claim.`,
      'info',
      '/my-claims'
    );

    // 🔔 PUSH NOTIFICATION: Notify all admins
    const adminUsers = await User.find({ role: 'admin' });
    for (const admin of adminUsers) {
      await NotificationService.createNotification(
        admin._id,
        'New Claim Requires Verification ⚠️',
        `A new claim requires admin verification for: "${post.title}"`,
        'warning',
        '/admin'
      );
    }

    // Populate details for response
    await claim.populate('post', 'title description location hiddenDetails');
    await claim.populate('finder', 'name email');

    res.status(201).json(claim);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Get user's claims
// @route   GET /api/claims/my
// @access  Private
router.get('/my', protect, async (req, res) => {
  try {
    const claims = await Claim.find({ 
      $or: [
        { finder: req.user._id },
        { owner: req.user._id }
      ]
    })
      .populate('post', 'title description postType location user')
      .populate('finder', 'name email')
      .populate('owner', 'name email')
      .sort({ createdAt: -1 });

    res.json(claims);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Add claimant (owner) hidden response
// @route   POST /api/claims/add-claimant
// @access  Private
router.post('/add-claimant', protect, async (req, res) => {
  try {
    const { claimId, claimantHiddenResponse } = req.body;

    const claim = await Claim.findById(claimId)
      .populate('post')
      .populate('finder');

    if (!claim) {
      return res.status(404).json({ message: 'Claim not found' });
    }

    // Check if user owns the post being claimed
    if (claim.post.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to respond to this claim' });
    }

    // Update claimant response
    claim.claimantHiddenResponse = claimantHiddenResponse;
    await claim.save();

    // 🔔 PUSH NOTIFICATION: Notify the finder that owner responded
    await NotificationService.createNotification(
      claim.finder._id,
      'Owner Provided Additional Details 📝',
      `The owner of "${claim.post.title}" has provided additional verification details.`,
      'info',
      '/my-claims'
    );

    // 🔔 PUSH NOTIFICATION: Notify admins that both parties have responded
    if (claim.finderHiddenResponse && claimantHiddenResponse) {
      const adminUsers = await User.find({ role: 'admin' });
      for (const admin of adminUsers) {
        await NotificationService.createNotification(
          admin._id,
          'Both Parties Have Responded ✅',
          `Both finder and owner have provided verification details for: "${claim.post.title}"`,
          'info',
          '/admin'
        );
      }
    }

    res.json(claim);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;