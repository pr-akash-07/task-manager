const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// POST /api/auth/register
// Registers a new user
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // 1. Simple validation checks
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'All fields (username, email, password) are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }

    // 2. Check if user already exists in the database
    // We check both username and email
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ message: 'Username or Email is already registered.' });
    }

    // 3. Hash the password before saving
    // Never store plain text passwords in the database!
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 4. Create new User object and save it to MongoDB
    const newUser = new User({
      username,
      email,
      password: hashedPassword
    });

    await newUser.save();

    // Respond with success
    res.status(201).json({ message: 'User registration successful! You can now log in.' });
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ message: 'Server error during registration. Please try again.' });
  }
});

// POST /api/auth/login
// Authenticates a user and returns a JWT token
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Simple validation checks
    if (!email || !password) {
      return res.status(400).json({ message: 'Please enter both email and password.' });
    }

    // 2. Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials. User not found.' });
    }

    // 3. Check if password matches
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials. Wrong password.' });
    }

    // 4. Generate a JWT Token that expires in 24 hours
    // The token payload contains user's MongoDB id and username
    const token = jwt.sign(
      { id: user._id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // 5. Respond with token and user details
    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ message: 'Server error during login. Please try again.' });
  }
});

module.exports = router;
