const jwt = require('jsonwebtoken');

// Auth middleware to check if the user is logged in
const auth = (req, res, next) => {
  try {
    // Get the Authorization header from the request
    const authHeader = req.header('Authorization');

    // Check if the header exists and starts with "Bearer "
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Access denied. No authentication token found.' });
    }

    // Extract the token (everything after "Bearer ")
    const token = authHeader.split(' ')[1];

    // Verify the token using the secret key we defined in .env
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user information (from the token payload) to the request object
    req.user = decoded;

    // Continue to the next function (the route handler)
    next();
  } catch (error) {
    // If verification fails, return 401 Unauthorized
    return res.status(401).json({ message: 'Session expired or token is invalid. Please login again.' });
  }
};

module.exports = auth;
