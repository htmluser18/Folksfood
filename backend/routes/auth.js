import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { db } from '../db/index.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_value_for_dev_only';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Generate JWT token helper
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, is_admin: user.is_admin },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
};

// @route   POST /api/auth/signup
// @desc    Register a new user
router.post('/signup', async (req, res) => {
  const { name, email, password, collegeName } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Please provide name, email and password' });
  }

  try {
    // Check if user exists
    const userCheck = await db.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
    if (userCheck.rows.length > 0) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    
    // Set default avatar
    const defaultAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(email)}`;

    // Insert user
    const newUser = await db.query(
      `INSERT INTO users (name, email, password_hash, profile_image, college_name, is_admin)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, name, email, profile_image, college_name, is_admin, created_at`,
      [name, email.toLowerCase(), passwordHash, defaultAvatar, collegeName || 'Student', false]
    );

    const user = newUser.rows[0];
    const token = generateToken(user);

    res.status(201).json({
      token,
      user
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Please provide email and password' });
  }

  try {
    // Check user
    const userResult = await db.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
    if (userResult.rows.length === 0) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const user = userResult.rows[0];

    // Check password
    if (!user.password_hash) {
      return res.status(400).json({ message: 'This email is registered with Google. Please use Google Login.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user);

    // Remove password_hash from response
    delete user.password_hash;

    res.json({
      token,
      user
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// @route   POST /api/auth/google
// @desc    Google Sign-In / User verification
router.post('/google', async (req, res) => {
  const { token: googleToken } = req.body;

  if (!googleToken) {
    return res.status(400).json({ message: 'Google credential token is required' });
  }

  try {
    let email, name, picture;

    // For local testing, if CLIENT_ID is default placeholder, mock it or proceed with verification
    const isPlaceholderId = !process.env.GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID.includes('placeholder');

    if (isPlaceholderId) {
      // Decode JWT token directly (mock mode for placeholder keys)
      // Google tokens are standard JWTs
      try {
        const decoded = jwt.decode(googleToken);
        if (decoded) {
          email = decoded.email;
          name = decoded.name;
          picture = decoded.picture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(email)}`;
        } else {
          throw new Error("Unable to decode token");
        }
      } catch (err) {
        // Fallback mock if decode fails
        email = `google_user_${Date.now()}@gmail.com`;
        name = 'Google User';
        picture = `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`;
      }
    } else {
      // Live verify token using Google Auth Library
      const ticket = await client.verifyIdToken({
        idToken: googleToken,
        audience: process.env.GOOGLE_CLIENT_ID
      });
      const payload = ticket.getPayload();
      email = payload.email;
      name = payload.name;
      picture = payload.picture;
    }

    // Check if user exists
    let userResult = await db.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
    let user;

    if (userResult.rows.length === 0) {
      // Create user if not exists
      const newUser = await db.query(
        `INSERT INTO users (name, email, profile_image, college_name, is_admin)
         VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, profile_image, college_name, is_admin, created_at`,
        [name, email.toLowerCase(), picture, 'Student', false]
      );
      user = newUser.rows[0];
    } else {
      user = userResult.rows[0];
      // Sync picture if it changed
      if (picture && user.profile_image !== picture) {
        const updateRes = await db.query(
          `UPDATE users SET profile_image = $1 WHERE id = $2 RETURNING id, name, email, profile_image, college_name, is_admin, created_at`,
          [picture, user.id]
        );
        user = updateRes.rows[0];
      }
      delete user.password_hash;
    }

    const sessionToken = generateToken(user);

    res.json({
      token: sessionToken,
      user
    });
  } catch (error) {
    console.error('Google Auth verification error:', error);
    res.status(400).json({ message: 'Invalid Google token' });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user profile details
// @access  Private
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const userResult = await db.query(
      'SELECT id, name, email, profile_image, college_name, is_admin, created_at FROM users WHERE id = $1',
      [req.user.id]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(userResult.rows[0]);
  } catch (error) {
    console.error('Auth me error:', error);
    res.status(500).json({ message: 'Server error fetching profile' });
  }
});

export default router;
