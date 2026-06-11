const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config(); // Loads environment variables from the .env file

// Import our routes
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');

// Create the Express app
const app = express();
const PORT = process.env.PORT || 5000;

// MIDDLEWARES
app.use(cors()); // Allows sharing resources between frontend and backend
app.use(express.json()); // Allows parsing JSON data in request bodies

// SERVE STATIC CLIENT FILES
// This maps everything in the 'client' folder to the root URL (e.g. localhost:5000)
// This is very beginner-friendly: you only run one server to see the full app!
app.use(express.static(path.join(__dirname, '../client')));

// CONNECT TO DATABASE (MONGODB)
// We connect to the URI defined in our .env file
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Successfully connected to MongoDB Database.');
  })
  .catch((error) => {
    console.error('MongoDB connection error:', error.message);
    console.log('--- ACTION REQUIRED ---');
    console.log('Please ensure your MongoDB server is installed and running locally,');
    console.log('or update MONGODB_URI in the .env file to use a MongoDB Atlas connection string.');
  });

// API ROUTING
// Mount the auth routes at /api/auth
app.use('/api/auth', authRoutes);
// Mount the task routes at /api/tasks
app.use('/api/tasks', taskRoutes);

// CATCH-ALL ROUTE
// If the user requests any path not covered by static files or API, serve index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/index.html'));
});

// START SERVER
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Try opening: http://localhost:${PORT} in your web browser!`);
});
