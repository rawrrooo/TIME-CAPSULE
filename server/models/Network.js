const mongoose = require('mongoose');

const networkSchema = new mongoose.Schema({
  user: String,      // user email
  friends: [String], // array of emails
});

module.exports = mongoose.models.Network || mongoose.model('Network', networkSchema);
