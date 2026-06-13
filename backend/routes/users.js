import express from 'express';
import { db } from '../db/index.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', authMiddleware, async (req, res) => {
  const { name, collegeName, profileImage } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Name is required' });
  }

  try {
    const query = `
      UPDATE users 
      SET name = $1, college_name = $2, profile_image = COALESCE($3, profile_image)
      WHERE id = $4
      RETURNING id, name, email, profile_image, college_name, is_admin, created_at
    `;
    const result = await db.query(query, [name, collegeName || 'Student', profileImage || null, req.user.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error updating profile' });
  }
});

// @route   GET /api/users/stats
// @desc    Get user contribution stats
// @access  Private
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    // Count reviews
    const reviewsRes = await db.query('SELECT COUNT(*) FROM reviews WHERE user_id = $1', [userId]);
    const reviewsCount = parseInt(reviewsRes.rows[0].count);

    // Count saved cafes
    const savedRes = await db.query('SELECT COUNT(*) FROM saved_cafes WHERE user_id = $1', [userId]);
    const savedCount = parseInt(savedRes.rows[0].count);

    // Count cafes added
    const cafesRes = await db.query('SELECT COUNT(*) FROM cafes WHERE created_by = $1', [userId]);
    const addedCount = parseInt(cafesRes.rows[0].count);

    res.json({
      reviewsCount,
      savedCount,
      addedCount,
      placesVisited: reviewsCount + addedCount // heuristic
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Server error fetching user stats' });
  }
});

// @route   GET /api/users/saved
// @desc    Get all saved cafes for the logged-in user
// @access  Private
router.get('/saved', authMiddleware, async (req, res) => {
  try {
    const query = `
      SELECT c.*, 
             COALESCE(
               (SELECT json_agg(image_url) FROM cafe_images WHERE cafe_id = c.id),
               '[]'::json
             ) as images
      FROM saved_cafes sc
      JOIN cafes c ON sc.cafe_id = c.id
      WHERE sc.user_id = $1 AND (c.approval_status = 'Approved' OR c.created_by = $1 OR $2 = true)
      ORDER BY sc.created_at DESC
    `;
    const result = await db.query(query, [req.user.id, req.user.is_admin]);
    res.json(result.rows);
  } catch (error) {
    console.error('Get saved cafes error:', error);
    res.status(500).json({ message: 'Server error fetching saved cafes' });
  }
});

// @route   GET /api/users/reviews
// @desc    Get all reviews written by user
// @access  Private
router.get('/reviews', authMiddleware, async (req, res) => {
  try {
    const query = `
      SELECT r.*, c.name as cafe_name, c.address as cafe_address
      FROM reviews r
      JOIN cafes c ON r.cafe_id = c.id
      WHERE r.user_id = $1
      ORDER BY r.created_at DESC
    `;
    const result = await db.query(query, [req.user.id]);
    res.json(result.rows);
  } catch (error) {
    console.error('Get user reviews error:', error);
    res.status(500).json({ message: 'Server error fetching reviews' });
  }
});

// @route   GET /api/users/cafes
// @desc    Get all cafes created by user
// @access  Private
router.get('/cafes', authMiddleware, async (req, res) => {
  try {
    const query = `
      SELECT c.*,
             COALESCE(
               (SELECT json_agg(image_url) FROM cafe_images WHERE cafe_id = c.id),
               '[]'::json
             ) as images
      FROM cafes c
      WHERE c.created_by = $1
      ORDER BY c.created_at DESC
    `;
    const result = await db.query(query, [req.user.id]);
    res.json(result.rows);
  } catch (error) {
    console.error('Get user cafes error:', error);
    res.status(500).json({ message: 'Server error fetching user cafes' });
  }
});

export default router;
