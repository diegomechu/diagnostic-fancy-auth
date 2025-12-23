// Token blacklist to invalidate tokens on logout using Redis
const redis = require('./redis');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const BLACKLIST_PREFIX = 'blacklist:token:';

/**
 * Adds a token to the blacklist in Redis
 * The token will be stored with a TTL (time to live) equal to its expiration time
 * @param {string} token - JWT token to blacklist
 */
const addToBlacklist = async (token) => {
  try {
    // Decode token to get expiration time
    const decoded = jwt.decode(token);
    
    if (!decoded || !decoded.exp) {
      // If token doesn't have expiration, set a default TTL of 24 hours
      const defaultTTL = 24 * 60 * 60; // 24 hours in seconds
      await redis.setex(`${BLACKLIST_PREFIX}${token}`, defaultTTL, '1');
      return;
    }

    // Calculate TTL based on token expiration
    const currentTime = Math.floor(Date.now() / 1000);
    const ttl = decoded.exp - currentTime;

    // Only add to blacklist if token hasn't expired yet
    if (ttl > 0) {
      await redis.setex(`${BLACKLIST_PREFIX}${token}`, ttl, '1');
    }
  } catch (error) {
    console.error('Error adding token to blacklist:', error);
    // Don't throw error, just log it to prevent breaking the logout flow
  }
};

/**
 * Checks if a token is in the blacklist
 * @param {string} token - JWT token to check
 * @returns {Promise<boolean>} - True if token is blacklisted, false otherwise
 */
const isBlacklisted = async (token) => {
  try {
    const result = await redis.get(`${BLACKLIST_PREFIX}${token}`);
    return result !== null; // If key exists, token is blacklisted
  } catch (error) {
    console.error('Error checking blacklist:', error);
    // If Redis fails, return false to allow the request (fail open)
    // In production, you might want to fail closed for security
    return false;
  }
};

module.exports = {
  addToBlacklist,
  isBlacklisted
};

