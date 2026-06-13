import express from 'express';
import { db } from '../db/index.js';

const router = express.Router();

// @route   GET /api/search
// @desc    Server-side search suggestions and full text search results
router.get('/', async (req, res) => {
  const { query } = req.query;

  if (!query || query.trim().length < 2) {
    return res.json({ suggestions: [], cafes: [] });
  }

  try {
    const searchQuery = `%${query.trim()}%`;

    // 1. Fetch matching cafes
    const cafesQuery = `
      SELECT c.*, 
             COALESCE(
               (SELECT json_agg(image_url) FROM cafe_images WHERE cafe_id = c.id),
               '[]'::json
             ) as images
      FROM cafes c
      WHERE c.approval_status = 'Approved' 
        AND (c.name ILIKE $1 OR c.address ILIKE $1 OR c.description ILIKE $1)
      ORDER BY c.rating_average DESC, c.review_count DESC
      LIMIT 15
    `;
    const cafesResult = await db.query(cafesQuery, [searchQuery]);
    const cafes = cafesResult.rows;

    // 2. Generate quick autocomplete suggestions
    // Match Names
    const nameSuggestions = cafes
      .filter(c => c.name.toLowerCase().includes(query.toLowerCase()))
      .map(c => ({ text: c.name, type: 'name', value: c.name }))
      .slice(0, 5);

    // Match Categories (unique list)
    const catQuery = `
      SELECT DISTINCT category 
      FROM cafes 
      WHERE approval_status = 'Approved' AND category ILIKE $1
      LIMIT 3
    `;
    const catResult = await db.query(catQuery, [searchQuery]);
    const catSuggestions = catResult.rows.map(row => ({
      text: `Category: ${row.category}`,
      type: 'category',
      value: row.category
    }));

    // Combine suggestions
    const suggestions = [...nameSuggestions, ...catSuggestions].slice(0, 6);

    res.json({
      suggestions,
      cafes
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ message: 'Server error processing search' });
  }
});

export default router;
