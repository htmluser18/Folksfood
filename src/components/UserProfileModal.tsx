import React, { useState, useEffect } from 'react';
import { 
  X, MapPin, Heart, BookOpen, Star, 
  Settings, CheckSquare, Award, Clock, ArrowRight, Eye, LogOut, Edit3, Trash2
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Cafe, Review, UserStats } from '../types';

interface UserProfileModalProps {
  onClose: () => void;
  onSelectCafe: (cafe: Cafe) => void;
  onRefreshData?: () => void;
}

export default function UserProfileModal({ 
  onClose,
  onSelectCafe,
  onRefreshData
}: UserProfileModalProps) {
  const { user, logout, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<'stats' | 'saved' | 'recent' | 'reviews' | 'admin'>('stats');
  
  // Data states
  const [stats, setStats] = useState<UserStats>({ reviewsCount: 0, savedCount: 0, addedCount: 0, placesVisited: 0 });
  const [savedCafes, setSavedCafes] = useState<Cafe[]>([]);
  const [userReviews, setUserReviews] = useState<Review[]>([]);
  const [pendingCafes, setPendingCafes] = useState<Cafe[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<Cafe[]>([]);

  // Edit profile states
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editCollege, setEditCollege] = useState(user?.college_name || '');
  const [editAvatar, setEditAvatar] = useState(user?.profile_image || '');
  
  const [loading, setLoading] = useState(false);
  const [tabLoading, setTabLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Fetch stats on mount
  useEffect(() => {
    fetchStats();
    
    // Load recently viewed from localStorage
    try {
      const stored = localStorage.getItem('recentlyViewed');
      if (stored) {
        setRecentlyViewed(JSON.parse(stored));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Fetch data when active tab changes
  useEffect(() => {
    if (activeTab === 'saved') {
      fetchSavedCafes();
    } else if (activeTab === 'reviews') {
      fetchUserReviews();
    } else if (activeTab === 'admin' && user?.is_admin) {
      fetchPendingCafes();
    }
  }, [activeTab]);

  const fetchStats = async () => {
    try {
      const data = await api.users.getStats();
      setStats(data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const fetchSavedCafes = async () => {
    setTabLoading(true);
    try {
      const data = await api.users.getSaved();
      setSavedCafes(data);
    } catch (err) {
      console.error(err);
    } finally {
      setTabLoading(false);
    }
  };

  const fetchUserReviews = async () => {
    setTabLoading(true);
    try {
      const data = await api.users.getReviews();
      setUserReviews(data);
    } catch (err) {
      console.error(err);
    } finally {
      setTabLoading(false);
    }
  };

  const fetchPendingCafes = async () => {
    setTabLoading(true);
    try {
      // Admins fetch all cafes, then we filter for pending
      const res = await api.cafes.getAll({ limit: 100 });
      const pending = res.cafes.filter(c => c.approval_status === 'Pending');
      setPendingCafes(pending);
    } catch (err) {
      console.error(err);
    } finally {
      setTabLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile(editName, editCollege, editAvatar);
      setIsEditing(false);
      fetchStats();
    } catch (err) {
      console.error(err);
      alert('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (cafeId: string) => {
    setActionLoadingId(cafeId);
    try {
      await api.cafes.approve(cafeId, 'Approved');
      setPendingCafes(prev => prev.filter(c => c.id !== cafeId));
      fetchStats();
      if (onRefreshData) onRefreshData();
    } catch (err) {
      console.error(err);
      alert('Error approving cafe');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleReject = async (cafeId: string) => {
    if (!confirm('Are you sure you want to reject and delete this cafe?')) return;
    setActionLoadingId(cafeId);
    try {
      await api.cafes.approve(cafeId, 'Rejected');
      await api.cafes.delete(cafeId);
      setPendingCafes(prev => prev.filter(c => c.id !== cafeId));
      fetchStats();
      if (onRefreshData) onRefreshData();
    } catch (err) {
      console.error(err);
      alert('Error rejecting cafe');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleCafeClick = (cafe: Cafe) => {
    onSelectCafe(cafe);
    onClose();
  };

  const handleLogoutClick = () => {
    logout();
    onClose();
  };

  if (!user) return null;

  return (
    <div className="fixed inset-0 z-[3000] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      {/* Backdrop */}
      <div className="absolute inset-0" onClick={onClose}></div>

      {/* Modal Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative bg-white rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden z-10 border border-gray-100 flex flex-col my-8"
      >
        {/* Header banner */}
        <div className="bg-gradient-to-r from-primary to-rose-500 p-6 text-white relative">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 bg-black/20 hover:bg-black/30 text-white rounded-full transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center space-x-4">
            <img 
              src={user.profile_image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`} 
              alt={user.name} 
              className="w-16 h-16 rounded-full bg-white border-2 border-white/50 shadow-md object-cover" 
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                <h2 className="text-xl font-bold truncate">{user.name}</h2>
                <button 
                  onClick={() => setIsEditing(!isEditing)}
                  className="p-1 hover:bg-white/20 rounded-lg text-white/80 hover:text-white transition-colors"
                  title="Edit Profile"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs text-white/90 flex items-center space-x-1 mt-0.5 font-medium truncate">
                <MapPin className="w-3 h-3 text-accent fill-accent" />
                <span>{user.college_name || 'Student'}</span>
              </p>
              <div className="flex space-x-1.5 mt-2">
                <span className="bg-white/20 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  {user.is_admin ? 'Admin Panel' : 'Student Elite'}
                </span>
                <span className="bg-accent text-amber-900 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Level {stats.reviewsCount > 5 ? '5 Foodie' : '2 Explorer'}
                </span>
              </div>
            </div>
            
            <button
              onClick={handleLogoutClick}
              className="flex flex-col items-center p-2 bg-black/10 hover:bg-black/20 rounded-xl text-white/90 hover:text-white transition-all active:scale-95 flex-shrink-0"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-[9px] font-bold mt-1">Logout</span>
            </button>
          </div>
        </div>

        {/* Edit Profile Form */}
        {isEditing && (
          <form onSubmit={handleUpdateProfile} className="bg-gray-50 border-b border-gray-150 p-5 space-y-4">
            <h3 className="text-xs font-black text-gray-700 uppercase tracking-wider">Edit Profile</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[9px] uppercase tracking-wider font-extrabold text-gray-400 block mb-1">Display Name</label>
                <input
                  type="text"
                  required
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-gray-750 focus:outline-none focus:ring-1 focus:ring-primary"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
              </div>
              <div>
                <label className="text-[9px] uppercase tracking-wider font-extrabold text-gray-400 block mb-1">College/University</label>
                <input
                  type="text"
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-gray-750 focus:outline-none focus:ring-1 focus:ring-primary"
                  value={editCollege}
                  onChange={(e) => setEditCollege(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-[9px] uppercase tracking-wider font-extrabold text-gray-400 block mb-1">Profile Image URL</label>
                <input
                  type="url"
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-gray-750 focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="https://example.com/photo.jpg"
                  value={editAvatar}
                  onChange={(e) => setEditAvatar(e.target.value)}
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2 pt-1">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-3 py-1.5 border border-gray-200 text-gray-600 rounded-lg text-xs font-semibold hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-3 py-1.5 bg-primary text-white rounded-lg text-xs font-bold hover:bg-primary-dark shadow-sm"
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-150 text-xs font-bold text-gray-500 overflow-x-auto bg-gray-50 flex-shrink-0 scrollbar-none">
          <button
            onClick={() => setActiveTab('stats')}
            className={`flex-1 py-3 px-4 border-b-2 text-center whitespace-nowrap transition-colors ${
              activeTab === 'stats' ? 'border-primary text-primary bg-white' : 'border-transparent hover:bg-gray-100/50'
            }`}
          >
            Dashboard
          </button>
          
          <button
            onClick={() => setActiveTab('saved')}
            className={`flex-1 py-3 px-4 border-b-2 text-center whitespace-nowrap transition-colors relative ${
              activeTab === 'saved' ? 'border-primary text-primary bg-white' : 'border-transparent hover:bg-gray-100/50'
            }`}
          >
            Saved ({stats.savedCount})
          </button>

          <button
            onClick={() => setActiveTab('recent')}
            className={`flex-1 py-3 px-4 border-b-2 text-center whitespace-nowrap transition-colors ${
              activeTab === 'recent' ? 'border-primary text-primary bg-white' : 'border-transparent hover:bg-gray-100/50'
            }`}
          >
            Recently Viewed
          </button>

          <button
            onClick={() => setActiveTab('reviews')}
            className={`flex-1 py-3 px-4 border-b-2 text-center whitespace-nowrap transition-colors ${
              activeTab === 'reviews' ? 'border-primary text-primary bg-white' : 'border-transparent hover:bg-gray-100/50'
            }`}
          >
            My Reviews ({stats.reviewsCount})
          </button>

          {user.is_admin && (
            <button
              onClick={() => setActiveTab('admin')}
              className={`flex-1 py-3 px-4 border-b-2 text-center text-amber-600 border-transparent hover:bg-amber-50 whitespace-nowrap transition-colors ${
                activeTab === 'admin' ? 'border-amber-500 bg-amber-50/50 font-bold' : ''
              }`}
            >
              Verify Queue
            </button>
          )}
        </div>

        {/* Tab Contents */}
        <div className="p-6 overflow-y-auto max-h-[45vh] min-h-[300px]">
          {tabLoading ? (
            <div className="flex items-center justify-center h-[200px]">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <>
              {/* Stats Tab */}
              {activeTab === 'stats' && (
                <div className="space-y-6">
                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 text-center">
                      <div className="p-2 bg-rose-50 text-primary w-9 h-9 rounded-xl flex items-center justify-center mx-auto mb-2">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <span className="text-2xl font-black text-gray-900">{stats.placesVisited}</span>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">Places Visited</p>
                    </div>

                    <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 text-center">
                      <div className="p-2 bg-green-50 text-green-600 w-9 h-9 rounded-xl flex items-center justify-center mx-auto mb-2">
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <span className="text-2xl font-black text-gray-900">{stats.reviewsCount}</span>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">Reviews Written</p>
                    </div>

                    <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 text-center">
                      <div className="p-2 bg-blue-50 text-blue-600 w-9 h-9 rounded-xl flex items-center justify-center mx-auto mb-2">
                        <Heart className="w-5 h-5 fill-blue-50 text-blue-600" />
                      </div>
                      <span className="text-2xl font-black text-gray-900">{stats.savedCount}</span>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">Saved Cafes</p>
                    </div>

                    <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 text-center">
                      <div className="p-2 bg-yellow-50 text-amber-500 w-9 h-9 rounded-xl flex items-center justify-center mx-auto mb-2">
                        <Star className="w-5 h-5 fill-yellow-50 text-amber-500" />
                      </div>
                      <span className="text-2xl font-black text-gray-900">{stats.addedCount}</span>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">Cafes Added</p>
                    </div>
                  </div>

                  {/* Achievements banner */}
                  <div className="border border-gray-150 rounded-2xl p-4 flex items-center space-x-3 bg-gradient-to-r from-amber-50 to-yellow-100/50">
                    <div className="p-2.5 bg-accent text-amber-900 rounded-xl">
                      <Award className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-amber-900 text-sm">Active Contributor Badge</h4>
                      <p className="text-xs text-amber-800">
                        {stats.reviewsCount < 3 
                          ? `Write ${3 - stats.reviewsCount} more review(s) to unlock standard foodie benefits!` 
                          : 'You are an elite food guide! You unlock student discounts.'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Saved Tab */}
              {activeTab === 'saved' && (
                <div className="space-y-3">
                  {savedCafes.length > 0 ? (
                    savedCafes.map((cafe) => (
                      <div 
                        key={cafe.id}
                        onClick={() => handleCafeClick(cafe)}
                        className="flex items-center justify-between p-3 border border-gray-100 hover:border-primary rounded-2xl bg-white hover:bg-red-50/5 cursor-pointer transition-all group"
                      >
                        <div className="flex items-center space-x-3 min-w-0">
                          <img 
                            src={cafe.images && cafe.images.length > 0 ? cafe.images[0] : cafe.image_url} 
                            alt={cafe.name} 
                            className="w-12 h-12 rounded-xl object-cover bg-gray-100 flex-shrink-0" 
                          />
                          <div className="min-w-0">
                            <h4 className="font-bold text-gray-900 text-xs truncate group-hover:text-primary transition-colors">{cafe.name}</h4>
                            <p className="text-[10px] text-gray-400 truncate">{cafe.address}</p>
                            <div className="flex items-center space-x-1.5 mt-0.5">
                              <span className="text-[10px] text-primary font-bold">₹{cafe.avg_budget}/person</span>
                              <span className="text-gray-300">•</span>
                              <span className="text-[10px] text-green-700 font-bold">★ {cafe.rating_average}</span>
                            </div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-10 space-y-2">
                      <Heart className="w-10 h-10 text-gray-300 mx-auto" />
                      <p className="text-xs text-gray-500 font-medium">Your wishlist is empty. Tap the heart icon on any card to save it!</p>
                    </div>
                  )}
                </div>
              )}

              {/* Recent Tab */}
              {activeTab === 'recent' && (
                <div className="space-y-3">
                  {recentlyViewed.length > 0 ? (
                    recentlyViewed.map((cafe) => (
                      <div 
                        key={cafe.id}
                        onClick={() => handleCafeClick(cafe)}
                        className="flex items-center justify-between p-3 border border-gray-100 hover:border-primary rounded-2xl bg-white hover:bg-red-50/5 cursor-pointer transition-all group"
                      >
                        <div className="flex items-center space-x-3 min-w-0">
                          <img 
                            src={cafe.images && cafe.images.length > 0 ? cafe.images[0] : cafe.image_url} 
                            alt={cafe.name} 
                            className="w-12 h-12 rounded-xl object-cover bg-gray-100 flex-shrink-0" 
                          />
                          <div className="min-w-0">
                            <h4 className="font-bold text-gray-900 text-xs truncate group-hover:text-primary transition-colors">{cafe.name}</h4>
                            <p className="text-[10px] text-gray-400 truncate">{cafe.address}</p>
                            <div className="flex items-center space-x-1.5 mt-0.5">
                              <span className="text-[10px] text-primary font-bold">₹{cafe.avg_budget}</span>
                              <span className="text-gray-300">•</span>
                              <span className="text-[10px] text-gray-500 font-medium">{cafe.category}</span>
                            </div>
                          </div>
                        </div>
                        <Eye className="w-4 h-4 text-gray-400 group-hover:text-primary transition-colors" />
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-10 space-y-2">
                      <Clock className="w-10 h-10 text-gray-300 mx-auto" />
                      <p className="text-xs text-gray-500 font-medium">You haven't viewed any cafe details yet this session.</p>
                    </div>
                  )}
                </div>
              )}

              {/* Reviews Tab */}
              {activeTab === 'reviews' && (
                <div className="space-y-4">
                  {userReviews.length > 0 ? (
                    userReviews.map((r) => (
                      <div key={r.id} className="border-b last:border-b-0 border-gray-100 pb-3 space-y-1.5">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="font-bold text-gray-900 text-xs block">{r.cafe_name || 'Cafe'}</span>
                            <span className="text-[9px] text-gray-400 font-semibold">
                              Submitted: {new Date(r.created_at).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex items-center space-x-0.5 bg-green-50 text-green-800 text-[10px] font-bold px-1.5 py-0.5 rounded">
                            <span>{r.rating}</span>
                            <Star className="w-2.5 h-2.5 fill-green-800" />
                          </div>
                        </div>
                        <p className="text-xs text-gray-600 leading-normal italic">"{r.review_text}"</p>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 space-y-2">
                      <BookOpen className="w-10 h-10 text-gray-300 mx-auto" />
                      <p className="text-xs text-gray-500 font-medium">No reviews written yet. Open any cafe and share your experience!</p>
                    </div>
                  )}
                </div>
              )}

              {/* Admin Pending Verification Tab */}
              {activeTab === 'admin' && user.is_admin && (
                <div className="space-y-3">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-amber-800 block mb-1">Pending Approval Queue ({pendingCafes.length})</span>
                  {pendingCafes.length > 0 ? (
                    pendingCafes.map((cafe) => (
                      <div 
                        key={cafe.id}
                        className="p-3 border border-amber-200 rounded-2xl bg-amber-50/20 flex flex-col sm:flex-row justify-between sm:items-center gap-3"
                      >
                        <div className="min-w-0">
                          <h4 className="font-bold text-gray-900 text-xs truncate">{cafe.name}</h4>
                          <p className="text-[10px] text-gray-500 truncate max-w-[280px]">{cafe.address}</p>
                          <span className="text-[10px] font-bold text-primary">₹{cafe.avg_budget}/person • {cafe.category}</span>
                        </div>
                        
                        <div className="flex items-center space-x-2 flex-shrink-0">
                          <button
                            onClick={() => handleCafeClick(cafe)}
                            className="px-2.5 py-1.5 border border-gray-200 text-gray-700 bg-white hover:bg-gray-50 rounded-lg text-[10px] font-bold"
                          >
                            View
                          </button>
                          <button
                            disabled={actionLoadingId === cafe.id}
                            onClick={() => handleApprove(cafe.id)}
                            className="px-3 py-1.5 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white rounded-lg text-[10px] font-bold flex items-center space-x-1"
                          >
                            <CheckSquare className="w-3 h-3" />
                            <span>Approve</span>
                          </button>
                          <button
                            disabled={actionLoadingId === cafe.id}
                            onClick={() => handleReject(cafe.id)}
                            className="p-1.5 bg-red-50 border border-red-200 text-primary hover:bg-red-100 rounded-lg transition-colors"
                            title="Reject & Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-10 space-y-2">
                      <CheckSquare className="w-10 h-10 text-gray-300 mx-auto" />
                      <p className="text-xs text-gray-500 font-medium">All submissions verified! Clean queue.</p>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
