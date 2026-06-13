-- Enable UUID generator extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT, -- Nullable for Google auth users
  profile_image TEXT,
  college_name TEXT,
  is_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Cafes Table
CREATE TABLE IF NOT EXISTS cafes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  address TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  avg_budget INTEGER NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Cafe', 'Restaurant', 'Fast Food', 'Tea Stall', 'Bakery', 'Hangout Spot')),
  phone TEXT,
  image_url TEXT,
  rating_average NUMERIC(3,2) DEFAULT 0.0,
  review_count INTEGER DEFAULT 0,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  approval_status TEXT DEFAULT 'Pending' CHECK (approval_status IN ('Pending', 'Approved', 'Rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Reviews Table
CREATE TABLE IF NOT EXISTS reviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  cafe_id UUID REFERENCES cafes(id) ON DELETE CASCADE NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT NOT NULL,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Saved Cafes Table
CREATE TABLE IF NOT EXISTS saved_cafes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  cafe_id UUID REFERENCES cafes(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT unique_user_cafe UNIQUE (user_id, cafe_id)
);

-- 5. Cafe Images Table (for multiple images per cafe)
CREATE TABLE IF NOT EXISTS cafe_images (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  cafe_id UUID REFERENCES cafes(id) ON DELETE CASCADE NOT NULL,
  image_url TEXT NOT NULL,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_cafes_category ON cafes(category);
CREATE INDEX IF NOT EXISTS idx_cafes_approval ON cafes(approval_status);
CREATE INDEX IF NOT EXISTS idx_cafes_budget ON cafes(avg_budget);
CREATE INDEX IF NOT EXISTS idx_reviews_cafe ON reviews(cafe_id);
CREATE INDEX IF NOT EXISTS idx_saved_user ON saved_cafes(user_id);
