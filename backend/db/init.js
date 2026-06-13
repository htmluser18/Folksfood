import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { db } from './index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initializeDatabase() {
  console.log('Initializing database schema...');
  try {
    // Read schema file
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    // Run schema queries
    await db.query(schemaSql);
    console.log('Schema created successfully.');

    // Check if users exist, if not, create seed users
    const userCheck = await db.query('SELECT COUNT(*) FROM users');
    let adminId, userId;

    if (parseInt(userCheck.rows[0].count) === 0) {
      console.log('Seeding users...');
      const adminPass = await bcrypt.hash('admin123', 10);
      const userPass = await bcrypt.hash('user123', 10);

      // Create admin user
      const adminRes = await db.query(
        `INSERT INTO users (name, email, password_hash, profile_image, college_name, is_admin)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        [
          'Likith Kumar',
          'likith@folksfood.com',
          adminPass,
          'https://api.dicebear.com/7.x/avataaars/svg?seed=Likith',
          'M.S. Ramaiah Institute of Technology',
          true
        ]
      );
      adminId = adminRes.rows[0].id;

      // Create regular user
      const userRes = await db.query(
        `INSERT INTO users (name, email, password_hash, profile_image, college_name, is_admin)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        [
          'Aarav Sharma',
          'aarav@student.com',
          userPass,
          'https://api.dicebear.com/7.x/avataaars/svg?seed=Aarav',
          'RV College of Engineering',
          false
        ]
      );
      userId = userRes.rows[0].id;
      console.log('Users seeded successfully.');
    } else {
      const adminRes = await db.query("SELECT id FROM users WHERE email = 'likith@folksfood.com'");
      const userRes = await db.query("SELECT id FROM users WHERE email = 'aarav@student.com'");
      adminId = adminRes.rows[0]?.id;
      userId = userRes.rows[0]?.id;
    }

    // Check if cafes exist, if not, seed cafes
    const cafeCheck = await db.query('SELECT COUNT(*) FROM cafes');
    if (parseInt(cafeCheck.rows[0].count) === 0) {
      console.log('Seeding cafes, reviews and images...');

      const sampleCafes = [
        {
          name: "The Chai Tapri & Hangout",
          category: "Tea Stall",
          avg_budget: 60,
          latitude: 12.9258,
          longitude: 77.4957,
          address: "Opposite Main University Gate, Sector 4",
          phone: "+91 98765 43210",
          description: "The ultimate student hub for ginger chai, bun-maska, and endless gossips. Super light on the pocket!",
          image_url: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&q=80&w=800",
          images: [
            "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&q=80&w=800",
            "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&q=80&w=800"
          ],
          reviews: [
            {
              rating: 5,
              text: "Best ginger tea in the area! The bun maska is always fresh. Extremely cheap and friendly staff.",
              email: "aarav@student.com"
            }
          ]
        },
        {
          name: "Cafe Brew House",
          category: "Cafe",
          avg_budget: 180,
          latitude: 12.9198,
          longitude: 77.5037,
          address: "2nd Cross, Engineering College Road",
          phone: "+91 99887 76655",
          description: "Cozy air-conditioned cafe with high-speed WiFi and delicious cold coffees. Perfect for study sessions and project collaborations.",
          image_url: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=800",
          images: [
            "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=800",
            "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=800"
          ],
          reviews: [
            {
              rating: 4,
              text: "Great wifi speed. I sat here for 4 hours working on my project. The cold coffee is top tier.",
              email: "likith@folksfood.com"
            }
          ]
        },
        {
          name: "Hungry Student Diner",
          category: "Restaurant",
          avg_budget: 150,
          latitude: 12.9298,
          longitude: 77.5067,
          address: "Galli No. 3, Near Commerce Hostel",
          phone: "+91 88776 65544",
          description: "Affordable North and South Indian thalis. Huge portions that will fill your stomach without emptying your wallet.",
          image_url: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=800",
          images: [
            "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=800",
            "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&q=80&w=800"
          ],
          reviews: [
            {
              rating: 5,
              text: "Unlimited rice with the ₹120 Thali. You can't ask for a better deal. Highly recommended for hostellers!",
              email: "aarav@student.com"
            }
          ]
        },
        {
          name: "Bite & Buzz Burger Bar",
          category: "Fast Food",
          avg_budget: 120,
          latitude: 12.9158,
          longitude: 77.4927,
          address: "Beside Metro Station Exit B, Market Square",
          phone: "+91 77665 54433",
          description: "Juicy burgers, crispy french fries, and thick shakes. Quick service and awesome college discounts available.",
          image_url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=800",
          images: [
            "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=800",
            "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&q=80&w=800"
          ],
          reviews: []
        }
      ];

      for (const c of sampleCafes) {
        // Insert cafe
        const cafeRes = await db.query(
          `INSERT INTO cafes (name, description, address, latitude, longitude, avg_budget, category, phone, image_url, created_by, approval_status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id`,
          [
            c.name,
            c.description,
            c.address,
            c.latitude,
            c.longitude,
            c.avg_budget,
            c.category,
            c.phone,
            c.image_url,
            adminId,
            'Approved'
          ]
        );
        const cafeId = cafeRes.rows[0].id;

        // Insert gallery images
        for (const img of c.images) {
          await db.query(
            `INSERT INTO cafe_images (cafe_id, image_url) VALUES ($1, $2)`,
            [cafeId, img]
          );
        }

        // Insert reviews
        for (const r of c.reviews) {
          const reviewerRes = await db.query('SELECT id FROM users WHERE email = $1', [r.email]);
          const reviewerId = reviewerRes.rows[0]?.id || userId;
          await db.query(
            `INSERT INTO reviews (user_id, cafe_id, rating, review_text) VALUES ($1, $2, $3, $4)`,
            [reviewerId, cafeId, r.rating, r.text]
          );
        }

        // Update ratings
        const statsRes = await db.query(
          `SELECT COUNT(*), AVG(rating) FROM reviews WHERE cafe_id = $1`,
          [cafeId]
        );
        const count = parseInt(statsRes.rows[0].count);
        const avg = statsRes.rows[0].avg ? parseFloat(parseFloat(statsRes.rows[0].avg).toFixed(1)) : 0.0;

        await db.query(
          `UPDATE cafes SET rating_average = $1, review_count = $2 WHERE id = $3`,
          [avg, count, cafeId]
        );
      }
      console.log('Cafes, reviews and images seeded successfully.');
    } else {
      console.log('Database already has cafes data, skipping seed.');
    }

    console.log('Database initialization completed successfully.');
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  }
}

// Run if called directly
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  initializeDatabase().then(() => process.exit(0));
}

export { initializeDatabase };
