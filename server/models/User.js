const mongoose = require('mongoose');

// Define the User Schema
// This tells MongoDB how our User data should look
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true, // No two users can have the same username
    trim: true,   // Remove extra spaces around the username
    minlength: [3, 'Username must be at least 3 characters long']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true, // No two users can register with the same email
    trim: true,
    lowercase: true, // Store emails in lowercase to prevent duplicates
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters long']
  }
}, {
  // Automatically create 'createdAt' and 'updatedAt' fields
  timestamps: true 
});

// Create and export the User model
module.exports = mongoose.model('User', userSchema);
