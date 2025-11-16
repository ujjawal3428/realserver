const express = require('express');
const Document = require('../models/Document');
const auth = require('../middleware/auth');
const router = express.Router();

// Get all documents for user
router.get('/', auth, async (req, res) => {
  try {
    const documents = await Document.find({
      $or: [
        { owner: req.user._id },
        { collaborators: req.user._id }
      ]
    }).populate('owner', 'username').sort({ updatedAt: -1 });

    res.json(documents);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single document (anyone with documentId can access)
router.get('/:id', async (req, res) => {
  try {
    const document = await Document.findById(req.params.id)
      .populate('owner', 'username')
      .populate('collaborators', 'username');

    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }

    // Anyone who has the documentId can access it
    return res.json(document);

  } catch (error) {
    console.error('Error loading document:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create document
router.post('/', auth, async (req, res) => {
  try {
    const document = new Document({
      title: req.body.title || 'Untitled Document',
      content: req.body.content || '',
      owner: req.user._id
    });

    await document.save();
    await document.populate('owner', 'username');

    res.status(201).json(document);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update document (save content)
router.patch('/:id', auth, async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    if (document.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Only owner can update document' });
    }

    if (req.body.title) document.title = req.body.title;
    if (req.body.content !== undefined) document.content = req.body.content;

    await document.save();
    res.json(document);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Share document with user by email
router.post('/:id/share', auth, async (req, res) => {
  try {
    const User = require('../models/User');
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const document = await Document.findById(req.params.id);
    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Only owner can share
    if (document.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Only owner can share document' });
    }

    // Find user by email
    const userToShare = await User.findOne({ email });
    if (!userToShare) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Don't share with owner
    if (userToShare._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ error: 'Cannot share with yourself' });
    }

    // Add to collaborators if not already added (compare by string to avoid ObjectId identity issues)
    const alreadyCollaborator = (document.collaborators || []).some(
      (c) => c.toString() === userToShare._id.toString()
    );
    if (!alreadyCollaborator) {
      document.collaborators.push(userToShare._id);
      await document.save();
    }

    await document.populate('collaborators', 'username email');
    res.json({
      message: 'Document shared successfully',
      document: document
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

