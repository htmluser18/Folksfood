import express from 'express';
import { db } from '../db/index.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/saved-cafes
// @desc    Get all saved cafes for the logged-in user
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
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

// @route   POST /api/saved-cafes
// @desc    Save a cafe (bookmark)
// @access  Private
router.post('/', authMiddleware, async (req, res) => {
  const { cafeId } = req.body;

  if (!cafeId) {
    return res.status(400).json({ message: 'Cafe ID is required' });
  }

  try {
    // Check if cafe exists
    const cafeCheck = await db.query('SELECT * FROM cafes WHERE id = $1', [cafeId]);
    if (cafeCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Cafe not found' });
    }

    // Insert saved cafe
    const query = `
      INSERT INTO saved_cafes (user_id, cafe_id)
      VALUES ($1, $2)
      ON CONFLICT (user_id, cafe_id) DO NOTHING
      RETURNING *
    `;
    const result = await db.query(query, [req.user.id, cafeId]);
    
    res.status(201).json({ message: 'Cafe saved successfully', saved: true });
  } catch (error) {
    console.error('Save cafe error:', error);
    res.status(500).json({ message: 'Server error saving cafe' });
  }
});

// @route   DELETE /api/saved-cafes/:cafeId
// @desc    Unsave a cafe (remove bookmark)
// @access  Private
router.delete('/:cafeId', authMiddleware, async (req, res) => {
  try {
    const result = await db.query(
      'DELETE FROM saved_cafes WHERE user_id = $1 AND cafe_id = $2 RETURNING *',
      [req.user.id, req.params.cafeId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Cafe was not saved' });
    }

    res.json({ message: 'Cafe unsaved successfully', saved: false });
  } catch (error) {
    console.error('Unsave cafe error:', error);
    res.status(500).json({ message: 'Server error unsaving cafe' });
  }
});

export default router;
