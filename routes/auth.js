const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { getDatabase } = require('../services/database');
const { validateUserRegistration, validateUserLogin } = require('../middleware/validation');
const { ValidationError, ConflictError, UnauthorizedError } = require('../middleware/errorHandler');

const router = express.Router();

// User Registration
router.post('/register', validateUserRegistration, async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    const db = getDatabase();

    // Check if user already exists
    db.get('SELECT id FROM users WHERE username = ? OR email = ?', [username, email], async (err, existingUser) => {
      if (err) {
        return next(err);
      }

      if (existingUser) {
        return next(new ConflictError('Username or email already exists'));
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);
      const userId = uuidv4();

      // Create user
      db.run(
        'INSERT INTO users (id, username, email, password) VALUES (?, ?, ?, ?)',
        [userId, username, email, hashedPassword],
        function(err) {
          if (err) {
            return next(err);
          }

          // Generate JWT token
          const token = jwt.sign(
            { userId, username, email },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
          );

          res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: {
              user: {
                id: userId,
                username,
                email
              },
              token
            }
          });
        }
      );
    });
  } catch (error) {
    next(error);
  }
});

// User Login
router.post('/login', validateUserLogin, async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const db = getDatabase();

    // Find user by username or email
    db.get('SELECT id, username, email, password FROM users WHERE username = ? OR email = ?', [username, username], async (err, user) => {
      if (err) {
        return next(err);
      }

      if (!user) {
        return next(new UnauthorizedError('Invalid credentials'));
      }

      // Check password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return next(new UnauthorizedError('Invalid credentials'));
      }

      // Generate JWT token
      const token = jwt.sign(
        { userId: user.id, username: user.username, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
      );

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: {
          user: {
            id: user.id,
            username: user.username,
            email: user.email
          },
          token
        }
      });
    });
  } catch (error) {
    next(error);
  }
});

// Get current user profile
router.get('/profile', (req, res, next) => {
  try {
    // This endpoint requires authentication, so it should be protected by middleware
    // For now, we'll return a message indicating it needs to be implemented with auth middleware
    res.status(200).json({
      success: true,
      message: 'Profile endpoint - requires authentication middleware',
      note: 'This endpoint should be protected by authenticateToken middleware'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
