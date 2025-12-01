// server/models/Capsule.js
const mongoose = require('mongoose');

const capsuleSchema = new mongoose.Schema({
  title: String,
  message: String,
  mediaUrls: [String],
  creator: String, // user sub from Auth0
  creator_name: String,
  sharedWith: [String],
  openDate: Date,
  isPublic: { type: Boolean, default: false }, 
  isOpened: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Capsule', capsuleSchema);
