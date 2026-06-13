import express from 'express';
import { db } from '../db/index.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Helper function to update cafe ratings and review counts
async function updateCafeRatingStats(cafeId) {
  try {
    // Get count and average
    const statsRes = await db.query(
      `SELECT COUNT(*), AVG(rating) FROM reviews WHERE cafe_id = $1`,
      [cafeId]
    );
    const count = parseInt(statsRes.rows[0].count);
    const avg = statsRes.rows[0].avg ? parseFloat(parseFloat(statsRes.rows[0].avg).toFixed(1)) : 0.0;

    // Update cafe table
    await db.query(
      `UPDATE cafes SET rating_average = $1, review_count = $2 WHERE id = $3`,
      [avg, count, cafeId]
    );
  } catch (error) {
    console.error('Error updating cafe rating statistics:', error);
  }
}

// @route   POST /api/reviews
// @desc    Add a review for a cafe
// @access  Private
router.post('/', authMiddleware, async (req, res) => {
  const { cafeId, rating, reviewText, imageUrl } = req.body;

  if (!cafeId || !rating || !reviewText) {
    return res.status(400).json({ message: 'Please provide cafeId, rating and review text' });
  }

  const ratingInt = parseInt(rating);
  if (isNaN(ratingInt) || ratingInt < 1 || ratingInt > 5) {
    return res.status(400).json({ message: 'Rating must be an integer between 1 and 5' });
  }

  try {
    // Check if cafe exists
    const cafeCheck = await db.query('SELECT * FROM cafes WHERE id = $1', [cafeId]);
    if (cafeCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Cafe not found' });
    }

    // Insert review
    const query = `
      INSERT INTO reviews (user_id, cafe_id, rating, review_text, image_url)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const result = await db.query(query, [req.user.id, cafeId, ratingInt, reviewText, imageUrl || null]);
    const review = result.rows[0];

    // Update average ratings in background
    await updateCafeRatingStats(cafeId);

    // Fetch user details to append
    const userRes = await db.query('SELECT name, profile_image, college_name FROM users WHERE id = $1', [req.user.id]);
    review.user_name = userRes.rows[0].name;
    review.user_avatar = userRes.rows[0].profile_image;
    review.user_college = userRes.rows[0].college_name;

    res.status(201).json(review);
  } catch (error) {
    console.error('Add review error:', error);
    res.status(500).json({ message: 'Server error adding review' });
  }
});

// @route   PUT /api/reviews/:id
// @desc    Edit user review
// @access  Private
router.put('/:id', authMiddleware, async (req, res) => {
  const { rating, reviewText, imageUrl } = req.body;

  if (!rating || !reviewText) {
    return res.status(400).json({ message: 'Please provide rating and review text' });
  }

  const ratingInt = parseInt(rating);
  if (isNaN(ratingInt) || ratingInt < 1 || ratingInt > 5) {
    return res.status(400).json({ message: 'Rating must be an integer between 1 and 5' });
  }

  try {
    // Check review existence and ownership
    const reviewCheck = await db.query('SELECT * FROM reviews WHERE id = $1', [req.params.id]);
    if (reviewCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Review not found' });
    }

    const review = reviewCheck.rows[0];
    if (review.user_id !== req.user.id && !req.user.is_admin) {
      return res.status(403).json({ message: 'Not authorized to edit this review' });
    }

    // Update review
    const query = `
      UPDATE reviews
      SET rating = $1, review_text = $2, image_url = COALESCE($3, image_url)
      WHERE id = $4
      RETURNING *
    `;
    const result = await db.query(query, [ratingInt, reviewText, imageUrl || null, req.params.id]);
    const updatedReview = result.rows[0];

    // Recalculate stats
    await updateCafeRatingStats(review.cafe_id);

    // Fetch user info
    const userRes = await db.query('SELECT name, profile_image, college_name FROM users WHERE id = $1', [review.user_id]);
    updatedReview.user_name = userRes.rows[0].name;
    updatedReview.user_avatar = userRes.rows[0].profile_image;
    updatedReview.user_college = userRes.rows[0].college_name;

    res.json(updatedReview);
  } catch (error) {
    console.error('Edit review error:', error);
    res.status(500).json({ message: 'Server error updating review' });
  }
});

// @route   DELETE /api/reviews/:id
// @desc    Delete user review
// @access  Private
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    // Check review existence and ownership
    const reviewCheck = await db.query('SELECT * FROM reviews WHERE id = $1', [req.params.id]);
    if (reviewCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Review not found' });
    }

    const review = reviewCheck.rows[0];
    if (review.user_id !== req.user.id && !req.user.is_admin) {
      return res.status(403).json({ message: 'Not authorized to delete this review' });
    }

    // Delete review
    await db.query('DELETE FROM reviews WHERE id = $1', [req.params.id]);

    // Recalculate stats
    await updateCafeRatingStats(review.cafe_id);

    res.json({ message: 'Review deleted successfully', reviewId: req.params.id, cafeId: review.cafe_id });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({ message: 'Server error deleting review' });
  }
});

export default router;
export { updateCafeRatingStats };
