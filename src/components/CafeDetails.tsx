import React, { useState, useEffect } from 'react';
import { 
  X, Star, MapPin, Phone, Clock, Compass, Heart, 
  Check, MessageSquare, ThumbsUp, Camera, Send 
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Cafe, Review } from '../types';

interface CafeDetailsProps {
  cafeId: string;
  onClose: () => void;
  onNavigate: (cafe: Cafe) => void;
  onSave: (cafe: Cafe) => void;
  isSaved: boolean;
  onAddReview: (cafeId: string, newReview: Review) => void;
  userLocation: { lat: number; lng: number } | null;
  onOpenAuth: () => void;
}

export default function CafeDetails({ 
  cafeId, 
  onClose, 
  onNavigate, 
  onSave, 
  isSaved, 
  onAddReview,
  userLocation,
  onOpenAuth
}: CafeDetailsProps) {
  const { user } = useAuth();
  
  const [cafe, setCafe] = useState<Cafe | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  const [activeImage, setActiveImage] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Fetch full details of the cafe from backend on mount/id change
  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const detailedCafe = await api.cafes.getById(cafeId);
        setCafe(detailedCafe);
        if (detailedCafe.images && detailedCafe.images.length > 0) {
          setActiveImage(detailedCafe.images[0]);
        } else if (detailedCafe.image_url) {
          setActiveImage(detailedCafe.image_url);
        }

        // Save to recently viewed list in localStorage
        try {
          const stored = localStorage.getItem('recentlyViewed');
          let list: Cafe[] = stored ? JSON.parse(stored) : [];
          // Avoid duplicates
          list = list.filter(c => c.id !== detailedCafe.id);
          list.unshift(detailedCafe);
          // Keep max 10
          list = list.slice(0, 10);
          localStorage.setItem('recentlyViewed', JSON.stringify(list));
        } catch (e) {
          console.error('Failed to update recently viewed list:', e);
        }
      } catch (err: any) {
        console.error(err);
        setError('Failed to fetch cafe details');
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [cafeId]);

  if (loading) {
    return (
      <div className="fixed inset-0 z-[3000] flex items-center justify-end bg-black/50 backdrop-blur-sm p-0 sm:p-4">
        <div className="absolute inset-0" onClick={onClose}></div>
        <div className="relative w-full sm:max-w-2xl h-full sm:h-[95vh] bg-white sm:rounded-3xl shadow-2xl flex items-center justify-center z-10">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (error || !cafe) {
    return (
      <div className="fixed inset-0 z-[3000] flex items-center justify-end bg-black/50 backdrop-blur-sm p-0 sm:p-4">
        <div className="absolute inset-0" onClick={onClose}></div>
        <div className="relative w-full sm:max-w-2xl h-full sm:h-[95vh] bg-white sm:rounded-3xl shadow-2xl p-6 flex flex-col items-center justify-center space-y-4 z-10">
          <p className="text-sm text-primary font-bold">{error || 'Cafe not found'}</p>
          <button onClick={onClose} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold">
            Close Panel
          </button>
        </div>
      </div>
    );
  }

  const {
    name,
    category,
    avg_budget,
    rating_average,
    review_count,
    address,
    phone,
    description,
    images = [],
    reviews = [],
    ratingBreakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  } = cafe;

  // Calculate distance & travel time if location exists
  const getDistanceString = () => {
    if (userLocation) {
      // Simple Haversine approximation in JS since we got coordinates
      const R = 6371; // km
      const dLat = (cafe.latitude - userLocation.lat) * Math.PI / 180;
      const dLon = (cafe.longitude - userLocation.lng) * Math.PI / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(userLocation.lat * Math.PI / 180) * Math.cos(cafe.latitude * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const dist = R * c;

      // Time estimate
      const speed = 20; // 20 km/h average
      const mins = Math.round((dist / speed) * 60);
      const timeStr = mins <= 1 ? '2 mins' : `${mins} mins`;

      return {
        dist: dist < 1 ? `${Math.round(dist * 1000)}m` : `${dist.toFixed(1)} km`,
        time: timeStr
      };
    }
    return null;
  };

  const routeInfo = getDistanceString();

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onOpenAuth();
      return;
    }
    if (!reviewComment.trim()) return;

    setSubmittingReview(true);
    try {
      const newReview = await api.reviews.create({
        cafeId: cafe.id,
        rating: reviewRating,
        reviewText: reviewComment
      });

      // Update state immediately
      setCafe(prev => {
        if (!prev) return null;
        const updatedReviews = [newReview, ...(prev.reviews || [])];
        const newCount = updatedReviews.length;
        
        // Recalculate average
        const totalRating = updatedReviews.reduce((sum, r) => sum + r.rating, 0);
        const newAvg = (totalRating / newCount).toFixed(1);

        // Update breakdown
        const newBreakdown = { ...prev.ratingBreakdown } as any;
        if (newBreakdown[reviewRating] !== undefined) {
          newBreakdown[reviewRating]++;
        }

        return {
          ...prev,
          reviews: updatedReviews,
          review_count: newCount,
          rating_average: newAvg,
          ratingBreakdown: newBreakdown
        };
      });

      onAddReview(cafe.id, newReview);
      setReviewComment('');
      setReviewSuccessMsg('Review submitted successfully! Thank you.');
      setTimeout(() => {
        setReviewSuccessMsg('');
      }, 4000);
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Error submitting review');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[3000] flex items-center justify-end bg-black/50 backdrop-blur-sm p-0 sm:p-4">
      {/* Backdrop click to close */}
      <div className="absolute inset-0" onClick={onClose}></div>

      {/* Details container */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="relative w-full sm:max-w-2xl h-full sm:h-[95vh] bg-white sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden z-10"
      >
        {/* Header bar */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-150 flex-shrink-0 bg-white">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-primary bg-red-50 px-2.5 py-0.5 rounded">
              {category}
            </span>
            <h2 className="text-xl font-bold text-gray-900 leading-tight mt-1">{name}</h2>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-gray-100 rounded-full text-gray-500 hover:text-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable details content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Image Gallery */}
          <div className="space-y-2">
            <div className="w-full h-64 rounded-2xl overflow-hidden relative border border-gray-100 bg-gray-50">
              <img 
                src={activeImage} 
                alt={name} 
                className="w-full h-full object-cover" 
              />
              <span className="absolute bottom-3 right-3 text-xs font-bold px-2.5 py-1 rounded-full shadow-md bg-green-500 text-white">
                Open
              </span>
            </div>

            {images.length > 1 && (
              <div className="flex items-center space-x-2 overflow-x-auto py-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(img)}
                    className={`relative w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all ${
                      activeImage === img ? 'border-primary scale-95' : 'border-transparent hover:border-gray-200'
                    }`}
                  >
                    <img src={img} alt={`${name} thumbnail ${idx}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions Panel */}
          <div className="flex flex-wrap gap-3 items-center justify-between bg-gray-50 p-4 rounded-2xl border border-gray-100">
            <div className="space-y-1">
              <span className="text-[11px] text-gray-500 font-semibold uppercase tracking-wide">Average Cost</span>
              <p className="text-lg font-bold text-gray-900">₹{avg_budget} <span className="text-xs font-normal text-gray-500">/ person</span></p>
            </div>

            <div className="flex space-x-2">
              {/* Navigate */}
              <button
                onClick={() => onNavigate(cafe)}
                className="flex items-center space-x-1.5 bg-primary hover:bg-primary-dark text-white font-bold px-4 py-2.5 rounded-xl shadow-md shadow-primary/10 transition-all text-xs"
              >
                <Compass className="w-4 h-4" />
                <span>Navigate</span>
              </button>

              {/* Bookmark */}
              <button
                onClick={() => onSave(cafe)}
                className={`flex items-center space-x-1.5 px-4 py-2.5 rounded-xl border text-xs font-bold transition-all ${
                  isSaved 
                    ? 'border-red-200 bg-red-50 text-primary shadow-inner' 
                    : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Heart className={`w-4 h-4 ${isSaved ? 'fill-primary text-primary' : ''}`} />
                <span>{isSaved ? "Saved" : "Save Place"}</span>
              </button>
            </div>
          </div>

          {/* Navigation Route Card if visible */}
          {routeInfo && (
            <div className="bg-blue-50 border border-blue-150 rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 rounded-xl text-blue-600">
                  <Compass className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-blue-900 text-xs">Route Active</h4>
                  <p className="text-xs text-blue-700 font-semibold">Distance: {routeInfo.dist}</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-blue-500 block uppercase font-bold">Est. Travel Time</span>
                <span className="text-sm font-extrabold text-blue-900">{routeInfo.time}</span>
              </div>
            </div>
          )}

          {/* Details & Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4">
              <h3 className="font-bold text-gray-900 text-sm border-b pb-2">Information</h3>
              
              <div className="flex items-start space-x-2.5 text-xs text-gray-600">
                <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                <span>{address}</span>
              </div>

              {phone && (
                <div className="flex items-center space-x-2.5 text-xs text-gray-600">
                  <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <a href={`tel:${phone}`} className="hover:text-primary hover:underline">{phone}</a>
                </div>
              )}

              <div className="flex items-center space-x-2.5 text-xs text-gray-600">
                <Clock className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <span>09:00 AM - 10:00 PM</span>
              </div>
            </div>

            {/* Amenities */}
            <div className="space-y-4">
              <h3 className="font-bold text-gray-900 text-sm border-b pb-2">Amenities</h3>
              <div className="grid grid-cols-2 gap-2">
                {['Student Discount', 'Charging Points', 'WiFi', 'Outdoor Seating'].map((item, idx) => (
                  <div key={idx} className="flex items-center space-x-2 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-100 text-xs font-semibold text-gray-700">
                    <Check className="w-3.5 h-3.5 text-green-500" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Short description */}
          <div className="space-y-2">
            <h3 className="font-bold text-gray-900 text-sm border-b pb-2">Description</h3>
            <p className="text-xs text-gray-600 leading-relaxed font-normal">{description || 'No description available for this venue.'}</p>
          </div>

          {/* Reviews & Ratings Section */}
          <div className="space-y-4">
            <h3 className="font-bold text-gray-900 text-sm border-b pb-2">Ratings & Reviews</h3>
            
            {/* Rating breakdown block */}
            <div className="flex flex-col md:flex-row gap-6 items-center p-4 bg-gray-50 rounded-2xl border border-gray-100">
              <div className="text-center md:border-r border-gray-200 md:pr-6 flex-shrink-0">
                <h4 className="text-4xl font-extrabold text-gray-900">{rating_average}</h4>
                <div className="flex items-center justify-center space-x-0.5 text-amber-500 my-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-3.5 h-3.5 ${i < Math.floor(parseFloat(String(rating_average))) ? 'fill-amber-500 text-amber-500' : 'text-gray-300'}`} />
                  ))}
                </div>
                <p className="text-[10px] text-gray-400 font-semibold">{review_count} reviews</p>
              </div>

              {/* Chart */}
              <div className="flex-1 w-full space-y-1.5">
                {[5, 4, 3, 2, 1].map((stars) => {
                  const count = (ratingBreakdown as any)[stars] || 0;
                  const pct = review_count > 0 ? (count / review_count) * 100 : 0;
                  return (
                    <div key={stars} className="flex items-center text-xs">
                      <span className="w-3 text-gray-500 font-bold text-[10px]">{stars}</span>
                      <Star className="w-2.5 h-2.5 text-gray-400 fill-gray-400 mx-1" />
                      <div className="flex-1 h-2 bg-gray-150 rounded-full overflow-hidden mx-2">
                        <div 
                          className={`h-full rounded-full ${
                            stars === 5 || stars === 4 ? 'bg-green-500' : stars === 3 ? 'bg-amber-400' : 'bg-red-400'
                          }`}
                          style={{ width: `${pct}%` }}
                        ></div>
                      </div>
                      <span className="w-8 text-right text-[10px] text-gray-400 font-medium">{Math.round(pct)}%</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Submit review Form */}
            {user ? (
              <form onSubmit={handleReviewSubmit} className="bg-gray-50 p-4 rounded-2xl border border-gray-100 space-y-3">
                <span className="text-xs font-bold text-gray-805 block">Write a Review</span>
                
                <div className="flex items-center space-x-2.5 mb-2">
                  <img src={user.profile_image} className="w-8 h-8 rounded-full bg-gray-100 border" />
                  <div>
                    <span className="font-bold text-gray-800 text-xs block">{user.name}</span>
                    <span className="text-[10px] text-gray-400 font-semibold">{user.college_name || 'Student Explorer'}</span>
                  </div>
                </div>

                {/* Clickable Star Rating Selection */}
                <div>
                  <span className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Your Rating</span>
                  <div className="flex items-center space-x-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-0.5 hover:scale-110 transition-transform"
                      >
                        <Star 
                          className={`w-6 h-6 transition-all ${
                            (hoverRating || reviewRating) >= star 
                              ? 'text-amber-500 fill-amber-500' 
                              : 'text-gray-300'
                          }`} 
                        />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-gray-600 ml-2">
                      {reviewRating === 5 ? 'Excellent' : reviewRating === 4 ? 'Very Good' : reviewRating === 3 ? 'Average' : reviewRating === 2 ? 'Disliked' : 'Terrible'}
                    </span>
                  </div>
                </div>

                {/* Comment text */}
                <div>
                  <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Your Feedback</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Share details of your experience (e.g. food quality, best items, price, seating)..."
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary placeholder-gray-400"
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                  />
                </div>

                <div className="flex justify-between items-center pt-1.5">
                  <button
                    type="button"
                    className="text-[11px] text-gray-505 font-bold hover:text-gray-700 flex items-center space-x-1"
                  >
                    <Camera className="w-3.5 h-3.5 text-gray-400" />
                    <span>Add Photos (optional)</span>
                  </button>
                  
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="flex items-center space-x-1 px-4 py-2 bg-primary hover:bg-primary-dark disabled:bg-red-400 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
                  >
                    <Send className="w-3 h-3" />
                    <span>{submittingReview ? 'Submitting...' : 'Submit Review'}</span>
                  </button>
                </div>

                {reviewSuccessMsg && (
                  <div className="text-xs text-green-600 font-bold bg-green-50 p-2 rounded-xl border border-green-150">
                    {reviewSuccessMsg}
                  </div>
                )}
              </form>
            ) : (
              <div className="bg-red-50/50 p-5 border border-dashed border-red-200 rounded-2xl text-center space-y-2">
                <p className="text-xs text-gray-650 font-semibold">You need to be logged in to leave reviews and submit ratings.</p>
                <button
                  onClick={onOpenAuth}
                  className="px-4 py-1.5 bg-primary hover:bg-primary-dark text-white rounded-lg text-xs font-bold shadow-md shadow-primary/10 transition-colors"
                >
                  Log In / Sign Up
                </button>
              </div>
            )}

            {/* List of reviews */}
            <div className="space-y-4 pt-2">
              {reviews.length > 0 ? (
                reviews.map((r) => (
                  <div key={r.id} className="border-b last:border-b-0 border-gray-100 pb-4 space-y-2">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center space-x-2.5">
                        <img 
                          src={r.user_avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${r.user_name}`} 
                          alt={r.user_name} 
                          className="w-9 h-9 rounded-full bg-gray-100 border border-gray-200 object-cover" 
                        />
                        <div>
                          <span className="font-bold text-gray-900 text-xs block">{r.user_name}</span>
                          <span className="text-[10px] text-gray-400 font-semibold">
                            {r.user_college} • {new Date(r.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-0.5 bg-green-50 text-green-800 text-[10px] font-bold px-1.5 py-0.5 rounded">
                        <span>{r.rating}</span>
                        <Star className="w-2.5 h-2.5 fill-green-800" />
                      </div>
                    </div>

                    <p className="text-xs text-gray-650 leading-relaxed font-normal">{r.review_text}</p>

                    <button className="flex items-center space-x-1 text-[10px] text-gray-400 font-bold hover:text-primary transition-colors">
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>Helpful (0)</span>
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-xs text-gray-400 font-semibold">
                  No reviews yet. Be the first to review!
                </div>
              )}
            </div>

          </div>

        </div>

      </motion.div>
    </div>
  );
}
