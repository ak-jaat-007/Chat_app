const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: String,
  password: { type: String, required: true },
  credits: { type: Number, default: 150 }
});

module.exports = mongoose.model('User', UserSchema);
