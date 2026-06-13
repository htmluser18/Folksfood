import express from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../db/index.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Haversine formula in JS to calculate distance
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
}

// Estimate travel time (driving/riding)
function estimateTravelTime(distanceKm) {
  if (distanceKm < 0.1) return '1 min';
  // Assume average urban speed of 20 km/h (including signals)
  const speedKmh = 20;
  const hours = distanceKm / speedKmh;
  const minutes = Math.round(hours * 60);
  return minutes <= 1 ? '2 mins' : `${minutes} mins`;
}

// @route   GET /api/cafes
// @desc    Get all cafes (with filters, sorting, search, geolocation)
router.get('/', async (req, res) => {
  const {
    lat,
    lng,
    search,
    category,
    budget,
    distance,
    rating,
    sortBy,
    limit = 50,
    offset = 0
  } = req.query;

  try {
    // Determine user session from token if present (optional auth check to see pending items)
    let currentUserId = null;
    let isAdmin = false;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET || 'fallback_secret_value_for_dev_only');
        currentUserId = decoded.id;
        isAdmin = decoded.is_admin;
      } catch (e) {
        // Ignore auth error for listing, treat as guest
      }
    }

    // Build query conditions
    let queryText = `
      SELECT c.*,
             COALESCE(
               (SELECT json_agg(image_url) FROM cafe_images WHERE cafe_id = c.id),
               '[]'::json
             ) as images
      FROM cafes c
      WHERE 1=1
    `;
    const params = [];
    let paramCounter = 1;

    // Filter by approval status: Guests see Approved, Users see Approved + their own, Admins see all
    if (isAdmin) {
      // Admin sees everything
    } else if (currentUserId) {
      queryText += ` AND (c.approval_status = 'Approved' OR c.created_by = $${paramCounter})`;
      params.push(currentUserId);
      paramCounter++;
    } else {
      queryText += ` AND c.approval_status = 'Approved'`;
    }

    // Server-side search filter
    if (search) {
      queryText += ` AND (
        c.name ILIKE $${paramCounter} OR 
        c.address ILIKE $${paramCounter} OR 
        c.description ILIKE $${paramCounter}
      )`;
      params.push(`%${search}%`);
      paramCounter++;
    }

    // Category filter
    if (category && category !== 'All') {
      queryText += ` AND c.category = $${paramCounter}`;
      params.push(category);
      paramCounter++;
    }

    // Rating filter
    if (rating && rating !== 'All') {
      let minRating = 0;
      if (rating === '4.5+') minRating = 4.5;
      else if (rating === '4+' || rating === '4.0+') minRating = 4.0;
      else if (rating === '3+' || rating === '3.0+') minRating = 3.0;

      if (minRating > 0) {
        queryText += ` AND c.rating_average >= $${paramCounter}`;
        params.push(minRating);
        paramCounter++;
      }
    }

    // Budget filter
    if (budget && budget !== 'All') {
      if (budget === 'Under ₹100') {
        queryText += ` AND c.avg_budget < 100`;
      } else if (budget === '₹100-₹200' || budget === '₹100–₹200') {
        queryText += ` AND c.avg_budget BETWEEN 100 AND 200`;
      } else if (budget === '₹200-₹300' || budget === '₹200–₹300') {
        queryText += ` AND c.avg_budget BETWEEN 201 AND 300`;
      } else if (budget === '₹300-₹500' || budget === '₹300–₹500') {
        queryText += ` AND c.avg_budget BETWEEN 301 AND 500`;
      } else if (budget === '₹500+' || budget === 'Above ₹500') {
        queryText += ` AND c.avg_budget > 500`;
      }
    }

    const result = await db.query(queryText, params);
    let cafesList = result.rows;

    // Haversine distance calculations if user location is provided
    const userLat = lat ? parseFloat(lat) : null;
    const userLng = lng ? parseFloat(lng) : null;

    cafesList = cafesList.map(cafe => {
      let distanceKm = null;
      let travelTime = null;

      if (userLat !== null && userLng !== null) {
        distanceKm = getDistance(userLat, userLng, cafe.latitude, cafe.longitude);
        travelTime = estimateTravelTime(distanceKm);
      }

      return {
        ...cafe,
        distanceKm,
        travelTime
      };
    });

    // Distance Filter (500m, 1km, 3km, 5km)
    if (distance && distance !== 'All' && userLat !== null && userLng !== null) {
      let maxDistanceKm = 9999;
      if (distance === '500m' || distance === 'Within 500m') maxDistanceKm = 0.5;
      else if (distance === '1km' || distance === 'Within 1 km') maxDistanceKm = 1.0;
      else if (distance === '3km' || distance === 'Within 3 km') maxDistanceKm = 3.0;
      else if (distance === '5km' || distance === 'Within 5 km') maxDistanceKm = 5.0;

      cafesList = cafesList.filter(c => c.distanceKm !== null && c.distanceKm <= maxDistanceKm);
    }

    // Sort sorting logic
    cafesList.sort((a, b) => {
      if (sortBy === 'Nearest' || sortBy === 'Nearest First') {
        if (a.distanceKm === null) return 1;
        if (b.distanceKm === null) return -1;
        return a.distanceKm - b.distanceKm;
      }
      if (sortBy === 'Lowest Budget' || sortBy === 'Lowest Budget First') {
        return a.avg_budget - b.avg_budget;
      }
      if (sortBy === 'Highest Budget' || sortBy === 'Highest Budget First') {
        return b.avg_budget - a.avg_budget;
      }
      if (sortBy === 'Highest Rating' || sortBy === 'Highest Rated') {
        return parseFloat(b.rating_average) - parseFloat(a.rating_average);
      }
      if (sortBy === 'Most Reviewed' || sortBy === 'Most Popular') {
        return b.review_count - a.review_count;
      }
      // Default: Newest first
      return new Date(b.created_at) - new Date(a.created_at);
    });

    // Paginate in JS to keep code clean and fast
    const paginatedCafes = cafesList.slice(parseInt(offset), parseInt(offset) + parseInt(limit));

    res.json({
      total: cafesList.length,
      cafes: paginatedCafes
    });
  } catch (error) {
    console.error('Get cafes error:', error);
    res.status(500).json({ message: 'Server error retrieving cafes' });
  }
});

// @route   GET /api/cafes/:id
// @desc    Get cafe details by ID
router.get('/:id', async (req, res) => {
  try {
    const cafeRes = await db.query(
      `SELECT c.*, u.name as creator_name
       FROM cafes c
       LEFT JOIN users u ON c.created_by = u.id
       WHERE c.id = $1`,
      [req.params.id]
    );

    if (cafeRes.rows.length === 0) {
      return res.status(404).json({ message: 'Cafe not found' });
    }

    const cafe = cafeRes.rows[0];

    // Fetch images gallery
    const imagesRes = await db.query(
      'SELECT id, image_url FROM cafe_images WHERE cafe_id = $1 ORDER BY uploaded_at ASC',
      [cafe.id]
    );
    cafe.images = imagesRes.rows.map(row => row.image_url);

    // Fetch reviews for this cafe
    const reviewsRes = await db.query(
      `SELECT r.*, u.name as user_name, u.profile_image as user_avatar, u.college_name as user_college
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.cafe_id = $1
       ORDER BY r.created_at DESC`,
      [cafe.id]
    );
    cafe.reviews = reviewsRes.rows;

    // Rating statistics Breakdown (1-5 stars)
    const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviewsRes.rows.forEach(rev => {
      if (breakdown[rev.rating] !== undefined) {
        breakdown[rev.rating]++;
      }
    });
    cafe.ratingBreakdown = breakdown;

    res.json(cafe);
  } catch (error) {
    console.error('Get cafe by ID error:', error);
    res.status(500).json({ message: 'Server error retrieving cafe details' });
  }
});

// @route   POST /api/cafes
// @desc    Submit a new cafe
// @access  Private
router.post('/', authMiddleware, async (req, res) => {
  const {
    name,
    description,
    address,
    latitude,
    longitude,
    avgBudget,
    category,
    phone,
    photos
  } = req.body;

  if (!name || !address || latitude === undefined || longitude === undefined || !avgBudget || !category) {
    return res.status(400).json({ message: 'Please provide name, address, coordinates, budget and category' });
  }

  try {
    const mainImageUrl = photos && photos.length > 0
      ? photos[0]
      : 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=800';

    // Insert cafe
    const query = `
      INSERT INTO cafes (name, description, address, latitude, longitude, avg_budget, category, phone, image_url, created_by, approval_status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *
    `;
    const result = await db.query(query, [
      name,
      description || '',
      address,
      parseFloat(latitude),
      parseFloat(longitude),
      parseInt(avgBudget),
      category,
      phone || '',
      mainImageUrl,
      req.user.id,
      'Pending' // Newly submitted cafes default to Pending
    ]);

    const newCafe = result.rows[0];

    // Insert gallery photos if provided
    const galleryImages = photos || [mainImageUrl];
    const insertedImages = [];
    for (const url of galleryImages) {
      const imgRes = await db.query(
        'INSERT INTO cafe_images (cafe_id, image_url) VALUES ($1, $2) RETURNING image_url',
        [newCafe.id, url]
      );
      insertedImages.push(imgRes.rows[0].image_url);
    }
    
    newCafe.images = insertedImages;
    newCafe.reviews = [];
    newCafe.ratingBreakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

    res.status(201).json(newCafe);
  } catch (error) {
    console.error('Submit cafe error:', error);
    res.status(500).json({ message: 'Server error submitting cafe' });
  }
});

// @route   PUT /api/cafes/:id/approve
// @desc    Approve/Reject a cafe
// @access  Admin
router.put('/:id/approve', adminMiddleware, async (req, res) => {
  const { status } = req.body; // 'Approved' or 'Rejected'

  if (!status || !['Approved', 'Rejected'].includes(status)) {
    return res.status(400).json({ message: 'Please provide a valid approval status' });
  }

  try {
    const query = `
      UPDATE cafes 
      SET approval_status = $1 
      WHERE id = $2 
      RETURNING *
    `;
    const result = await db.query(query, [status, req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Cafe not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Approve cafe error:', error);
    res.status(500).json({ message: 'Server error approving cafe' });
  }
});

// @route   DELETE /api/cafes/:id
// @desc    Delete a cafe
// @access  Admin
router.delete('/:id', adminMiddleware, async (req, res) => {
  try {
    const result = await db.query('DELETE FROM cafes WHERE id = $1 RETURNING *', [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Cafe not found' });
    }

    res.json({ message: 'Cafe deleted successfully', cafe: result.rows[0] });
  } catch (error) {
    console.error('Delete cafe error:', error);
    res.status(500).json({ message: 'Server error deleting cafe' });
  }
});

export default router;
export { getDistance, estimateTravelTime };
