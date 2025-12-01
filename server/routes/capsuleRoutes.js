// server/routes/capsuleRoutes.js
const express = require('express');
const mongoose = require('mongoose');
const Capsule = require('../models/Capsule');
const router = express.Router();

// Create capsule
router.post('/', async (req, res) => {
  try {
    const capsule = new Capsule({
      ...req.body,
       // Auth0 user ID
    });
    await capsule.save();
    res.status(201).json(capsule);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/', async (req, res) => {
  const id=req.query.id;
  try {
    const capsule = await Capsule.findById(id);
    const mediaUrls = capsule.mediaUrls || [];
    for (const url of mediaUrls) {
      try {
        const encodedUrl = encodeURIComponent(url);
        const mediaRes = await fetch(`http://localhost:5000/api/media?url=${encodedUrl}`, {
          method: 'DELETE',
          headers: {
            Authorization: req.headers.authorization || '', // optional: forward token
          },
        });

        if (!mediaRes.ok) {
          const errText = await mediaRes.text();
          console.warn(`Failed to delete media: ${url}`, errText);
        }
      } catch (err) {
        console.error(`Error calling DELETE /api/media for ${url}:`, err);
      }
    }
    
    await Capsule.deleteOne({ _id: new mongoose.Types.ObjectId(id) });
    res.status(200).json({ message: 'Capsule deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


router.get('/', async (req, res) => {
  const userEmail = req.query.email;
  const isPublic = req.query.isPublic;
  try {
  if (isPublic === 'true') {
      // Return public capsules that are already open
      const publicCapsules = await Capsule.find({
        isPublic: true,
        openDate: { $lte: new Date() }
      }).sort({ openDate: -1 });
      return res.json(publicCapsules);
    }

  if (!userEmail) return res.status(400).json({ error: 'Email is required' });
  
    const now = new Date();
    const capsules = await Capsule.find({
      creator: userEmail,
      openDate: { $lte: now }, // only capsules whose openDate is in the past
    }).sort({ openDate: -1 }); // optional: sort by date descending

    const lockedCapsules = await Capsule.find({
      creator: userEmail,
      openDate: { $gt: now }, // only capsules whose openDate is in the past
    }).sort({ openDate: 1 }); // optional: sort by date ascending

    res.json([capsules,lockedCapsules]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
