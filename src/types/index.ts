export interface User {
  id: string;
  name: string;
  email: string;
  profile_image?: string;
  college_name?: string;
  is_admin: boolean;
  created_at: string;
}

export interface Review {
  id: string;
  user_id: string;
  cafe_id: string;
  rating: number;
  review_text: string;
  image_url?: string;
  created_at: string;
  user_name?: string;
  user_avatar?: string;
  user_college?: string;
  cafe_name?: string;
}

export interface Cafe {
  id: string;
  name: string;
  description?: string;
  address: string;
  latitude: number;
  longitude: number;
  avg_budget: number;
  category: 'Cafe' | 'Restaurant' | 'Fast Food' | 'Tea Stall' | 'Bakery' | 'Hangout Spot';
  phone?: string;
  image_url?: string;
  rating_average: number | string;
  review_count: number;
  created_by?: string;
  approval_status: 'Pending' | 'Approved' | 'Rejected';
  created_at: string;
  images?: string[];
  reviews?: Review[];
  distanceKm?: number | null;
  travelTime?: string | null;
}

export interface SavedCafe {
  id: string;
  user_id: string;
  cafe_id: string;
  created_at: string;
}

export interface UserStats {
  reviewsCount: number;
  savedCount: number;
  addedCount: number;
  placesVisited: number;
}
