/**
 * Authentication Routes
 * Handles login and token refresh endpoints
 */

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { body, validationResult } = require('express-validator');
const {
  findUserByEmail,
  findUserById,
  storeRefreshToken,
  findRefreshToken,
  deleteRefreshToken
} = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

/**
 * Generate access token
 */
function generateAccessToken(user) {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

/**
 * Generate refresh token
 */
function generateRefreshToken() {
  return uuidv4() + '-' + uuidv4();
}

/**
 * Parse duration string to milliseconds
 */
function parseDuration(duration) {
  const match = duration.match(/^(\d+)([smhdw])$/);
  if (!match) return 3600000; // Default 1 hour

  const value = parseInt(match[1]);
  const unit = match[2];

  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
    w: 7 * 24 * 60 * 60 * 1000
  };

  return value * multipliers[unit];
}

/**
 * POST /auth/login
 * Authenticate user and return JWT tokens
 */
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  async (req, res) => {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation Error',
          details: errors.array()
        });
      }

      const { email, password } = req.body;

      // Find user
      const user = findUserByEmail(email);
      if (!user) {
        return res.status(401).json({
          error: 'Authentication Failed',
          message: 'Invalid email or password'
        });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({
          error: 'Authentication Failed',
          message: 'Invalid email or password'
        });
      }

      // Generate tokens
      const accessToken = generateAccessToken(user);
      const refreshToken = generateRefreshToken();

      // Calculate refresh token expiry
      const refreshExpiresMs = parseDuration(JWT_REFRESH_EXPIRES_IN);
      const refreshExpiresAt = new Date(Date.now() + refreshExpiresMs).toISOString();

      // Store refresh token
      storeRefreshToken(uuidv4(), user.id, refreshToken, refreshExpiresAt);

      // Return response
      res.json({
        accessToken,
        refreshToken,
        tokenType: 'Bearer',
        expiresIn: JWT_EXPIRES_IN,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'An error occurred during authentication'
      });
    }
  }
);

/**
 * POST /auth/refresh
 * Refresh access token using refresh token
 */
router.post(
  '/refresh',
  [
    body('refreshToken').notEmpty().withMessage('Refresh token is required')
  ],
  async (req, res) => {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation Error',
          details: errors.array()
        });
      }

      const { refreshToken } = req.body;

      // Find valid refresh token
      const tokenRecord = findRefreshToken(refreshToken);
      if (!tokenRecord) {
        return res.status(401).json({
          error: 'Invalid Token',
          message: 'Refresh token is invalid or expired'
        });
      }

      // Get user
      const user = findUserById(tokenRecord.user_id);
      if (!user) {
        return res.status(401).json({
          error: 'User Not Found',
          message: 'User associated with token not found'
        });
      }

      // Delete old refresh token
      deleteRefreshToken(refreshToken);

      // Generate new tokens
      const newAccessToken = generateAccessToken(user);
      const newRefreshToken = generateRefreshToken();

      // Calculate refresh token expiry
      const refreshExpiresMs = parseDuration(JWT_REFRESH_EXPIRES_IN);
      const refreshExpiresAt = new Date(Date.now() + refreshExpiresMs).toISOString();

      // Store new refresh token
      storeRefreshToken(uuidv4(), user.id, newRefreshToken, refreshExpiresAt);

      // Return response
      res.json({
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
        tokenType: 'Bearer',
        expiresIn: JWT_EXPIRES_IN,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        }
      });
    } catch (error) {
      console.error('Token refresh error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'An error occurred during token refresh'
      });
    }
  }
);

/**
 * GET /auth/me
 * Get current user info (requires authentication)
 */
router.get('/me', authenticateToken, (req, res) => {
  res.json({
    user: req.user
  });
});

/**
 * POST /auth/logout
 * Logout user and invalidate refresh token
 */
router.post(
  '/logout',
  [
    body('refreshToken').optional().isString()
  ],
  authenticateToken,
  (req, res) => {
    try {
      const { refreshToken } = req.body;

      if (refreshToken) {
        deleteRefreshToken(refreshToken);
      }

      res.json({
        message: 'Logged out successfully'
      });
    } catch (error) {
      console.error('Logout error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'An error occurred during logout'
      });
    }
  }
);

module.exports = router;
