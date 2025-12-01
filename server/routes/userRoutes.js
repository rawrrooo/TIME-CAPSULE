// server/routes/userRoutes.js
const express = require('express');
const User = require('../models/User');
const router = express.Router();

router.post('/sync', async (req, res) => {
  const { name, email } = req.body;

  if (!email) return res.status(400).json({ error: 'Email is required' });

  try {
    let user = await User.findOne({ email });

    if (!user) {
      user = new User({ name, email });
      await user.save();
    }

    res.status(200).json({ message: 'User synced', user });
  } catch (err) {
    console.error('User sync error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
