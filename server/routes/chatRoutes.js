const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const ChatMessage = require('../models/ChatMessage');
const Claim = require('../models/Claim');
const router = express.Router();

// @desc    Get messages for a claim
// @route   GET /api/chat/:claimId/messages
// @access  Private
router.get('/:claimId/messages', protect, async (req, res) => {
  try {
    const claim = await Claim.findById(req.params.claimId);

    if (!claim) {
      return res.status(404).json({ message: 'Claim not found' });
    }

    // Check if user is authorized to view these messages
    // User must be either the finder, owner, or admin
    const isAuthorized = 
      claim.finder.toString() === req.user._id.toString() ||
      claim.owner?.toString() === req.user._id.toString() ||
      req.user.role === 'admin';

    if (!isAuthorized) {
      return res.status(403).json({ message: 'Not authorized to view these messages' });
    }

    // Check if chat is enabled (verified claim)
    if (!claim.chatEnabled && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chat is locked until admin verification' });
    }

    const messages = await ChatMessage.find({ claim: req.params.claimId })
      .populate('sender', 'name email')
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Send a message
// @route   POST /api/chat/:claimId/messages
// @access  Private
router.post('/:claimId/messages', protect, async (req, res) => {
  try {
    const { message } = req.body;
    const claim = await Claim.findById(req.params.claimId);

    if (!claim) {
      return res.status(404).json({ message: 'Claim not found' });
    }

    // Check if user is authorized to send messages
    // User must be either the finder or owner
    const isAuthorized = 
      claim.finder.toString() === req.user._id.toString() ||
      claim.owner?.toString() === req.user._id.toString();

    if (!isAuthorized) {
      return res.status(403).json({ message: 'Not authorized to send messages in this chat' });
    }

    // Check if chat is enabled (verified claim)
    if (!claim.chatEnabled) {
      return res.status(403).json({ message: 'Chat is locked until admin verification' });
    }

    const chatMessage = await ChatMessage.create({
      claim: req.params.claimId,
      sender: req.user._id,
      message
    });

    // Populate sender details for response
    await chatMessage.populate('sender', 'name email');

    res.status(201).json(chatMessage);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;