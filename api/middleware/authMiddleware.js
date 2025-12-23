const jwt = require('jsonwebtoken');
const { StatusCodes } = require('http-status-codes');
const { isBlacklisted } = require('../utils/tokenBlacklist');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

const authenticateToken = async (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(StatusCodes.UNAUTHORIZED).json({ 
        error: 'Access token is required' 
      });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Check if token is blacklisted (now async)
    const blacklisted = await isBlacklisted(token);
    if (blacklisted) {
      return res.status(StatusCodes.UNAUTHORIZED).json({ 
        error: 'Token has been invalidated. Please login again.' 
      });
    }

    // Verify and decode token
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) {
        if (err.name === 'TokenExpiredError') {
          return res.status(StatusCodes.UNAUTHORIZED).json({ 
            error: 'Token has expired' 
          });
        }
        return res.status(StatusCodes.FORBIDDEN).json({ 
          error: 'Invalid token' 
        });
      }

      // Add user info to request object
      req.user = decoded;
      next();
    });
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ error: 'Internal server error' });
  }
};

module.exports = { authenticateToken };

