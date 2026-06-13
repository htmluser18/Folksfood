import React, { useState, useEffect, useRef } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import BudgetAssistant from './components/BudgetAssistant';
import Map from './components/Map';
import CafeCard from './components/CafeCard';
import CafeDetails from './components/CafeDetails';
import AddCafeModal from './components/AddCafeModal';
import UserProfileModal from './components/UserProfileModal';
import AuthModal from './components/AuthModal';
import { useAuth } from './context/AuthContext';
import { api } from './services/api';
import { Cafe, Review } from './types';
import { 
  Filter, SlidersHorizontal, Map as MapIcon, 
  List as ListIcon, RefreshCw, X, AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function App() {
  const { user } = useAuth();

  // Location States
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationText, setLocationText] = useState("Locating...");
  const [locationLoading, setLocationLoading] = useState(false);

  // Cafes lists
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [loadingCafes, setLoadingCafes] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  // Modals & Panels Active
  const [selectedCafeId, setSelectedCafeId] = useState<string | null>(null);
  const [showRoute, setShowRoute] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showAddCafeModal, setShowAddCafeModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authSuccessCallback, setAuthSuccessCallback] = useState<(() => void) | null>(null);
  
  // Mobile Tab View ('list' or 'map')
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [budgetFilter, setBudgetFilter] = useState('All');
  const [distanceFilter, setDistanceFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [ratingFilter, setRatingFilter] = useState('All');
  const [sortBy, setSortBy] = useState('Nearest First');
  const [studentBudgetLimit, setStudentBudgetLimit] = useState<number | null>(null);

  // User Saved Cafes list
  const [savedCafeIds, setSavedCafeIds] = useState<Set<string>>(new Set());

  const exploreSectionRef = useRef<HTMLDivElement>(null);
  const swipeCardsContainerRef = useRef<HTMLDivElement>(null);

  // Detect location on mount
  useEffect(() => {
    detectLocation();
  }, []);

  // Fetch saved cafe IDs whenever user state changes
  useEffect(() => {
    fetchSavedIds();
  }, [user]);

  // Fetch cafes whenever filters or location changes
  useEffect(() => {
    fetchCafesList();
  }, [userLocation, searchQuery, budgetFilter, distanceFilter, categoryFilter, ratingFilter, sortBy, studentBudgetLimit]);

  const detectLocation = () => {
    setLocationLoading(true);
    setLocationText("Locating...");
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(loc);
          setLocationText("My Location (GPS)");
          setLocationLoading(false);
        },
        (error) => {
          console.warn("Geolocation failed. Fallback to college hub (Bangalore):", error);
          const fallback = { lat: 12.9238, lng: 77.4987 }; // RVCE campus Bangalore
          setUserLocation(fallback);
          setLocationText("RVCE Campus, BLR");
          setLocationLoading(false);
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    } else {
      const fallback = { lat: 12.9238, lng: 77.4987 };
      setUserLocation(fallback);
      setLocationText("RVCE Campus, BLR");
      setLocationLoading(false);
    }
  };

  const fetchCafesList = async () => {
    setLoadingCafes(true);
    try {
      const filters: any = {
        search: searchQuery,
        category: categoryFilter,
        budget: budgetFilter,
        distance: distanceFilter,
        rating: ratingFilter,
        sortBy: sortBy,
      };

      if (userLocation) {
        filters.lat = userLocation.lat;
        filters.lng = userLocation.lng;
      }

      const data = await api.cafes.getAll(filters);

      // Apply client-side student budget assistant limit if set
      let finalCafes = data.cafes;
      if (studentBudgetLimit !== null) {
        finalCafes = finalCafes.filter(c => c.avg_budget <= studentBudgetLimit);
      }

      setCafes(finalCafes);
      setApiError(null);
    } catch (err) {
      console.error('Error loading cafes:', err);
      setApiError('Unable to connect to the backend server. Please verify your database connection and ensure the server is running.');
    } finally {
      setLoadingCafes(false);
    }
  };

  const fetchSavedIds = async () => {
    if (!user) {
      setSavedCafeIds(new Set());
      return;
    }
    try {
      const saved = await api.users.getSaved();
      setSavedCafeIds(new Set(saved.map(c => c.id)));
    } catch (err) {
      console.error('Error fetching user bookmarks:', err);
    }
  };

  const triggerAuthGuard = (callback: () => void) => {
    if (!user) {
      setAuthSuccessCallback(() => callback);
      setShowAuthModal(true);
      return false;
    }
    callback();
    return true;
  };

  const handleToggleSave = async (cafe: Cafe) => {
    triggerAuthGuard(async () => {
      const isCurrentlySaved = savedCafeIds.has(cafe.id);
      try {
        if (isCurrentlySaved) {
          await api.savedCafes.unsave(cafe.id);
          setSavedCafeIds(prev => {
            const next = new Set(prev);
            next.delete(cafe.id);
            return next;
          });
        } else {
          await api.savedCafes.save(cafe.id);
          setSavedCafeIds(prev => {
            const next = new Set(prev);
            next.add(cafe.id);
            return next;
          });
        }
      } catch (err) {
        console.error('Error updating bookmark status:', err);
      }
    });
  };

  const handleNavigate = (cafe: Cafe) => {
    setSelectedCafeId(cafe.id);
    setShowRoute(true);
    // Open google directions in a new window
    const originStr = userLocation ? `${userLocation.lat},${userLocation.lng}` : 'current+location';
    const destinationStr = `${cafe.latitude},${cafe.longitude}`;
    const gmapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${originStr}&destination=${destinationStr}&travelmode=driving`;
    window.open(gmapsUrl, '_blank');
  };

  const handleAddReview = (cafeId: string, newReview: Review) => {
    // Refresh cafes listing to reflect updated average rating/review count
    fetchCafesList();
  };

  const handleAddCafeSubmit = (newCafe: Cafe) => {
    // Added cafe immediately appended/refreshed
    fetchCafesList();
  };

  const handleSelectCafeFromSearch = (cafe: Cafe) => {
    setSelectedCafeId(cafe.id);
    handleExploreClick();
  };

  const handleClearBudgetLimit = () => {
    setStudentBudgetLimit(null);
  };

  const handleExploreClick = () => {
    exploreSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const selectedCafe = cafes.find(c => c.id === selectedCafeId) || null;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Navbar */}
      <Navbar 
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        locationText={locationLoading ? "Locating..." : locationText}
        onTriggerLocationDetect={detectLocation}
        onOpenProfile={() => triggerAuthGuard(() => setShowProfileModal(true))}
        onOpenAuth={() => setShowAuthModal(true)}
        onOpenAddCafe={() => triggerAuthGuard(() => setShowAddCafeModal(true))}
        onSelectCafeFromSearch={handleSelectCafeFromSearch}
      />

      {/* Hero Section */}
      <Hero 
        onExploreClick={handleExploreClick} 
        onAddCafeClick={() => triggerAuthGuard(() => setShowAddCafeModal(true))} 
      />

      {/* Main Exploration Section */}
      <div 
        ref={exploreSectionRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow grid grid-cols-1 lg:grid-cols-12 gap-8 scroll-mt-20"
      >
        {/* LEFT COLUMN: Filters, Budget Assistant & List (7 cols on desktop) */}
        <div className="lg:col-span-7 flex flex-col space-y-6">
          
          {/* Headline & Counter */}
          <div className="flex justify-between items-end border-b border-gray-200 pb-3">
            <div>
              <h2 className="text-2xl font-black text-gray-900">Explore Hanging Spots</h2>
              <p className="text-xs text-gray-500 font-semibold">Showing {cafes.length} affordable cafes near you</p>
            </div>
            
            {/* Mobile View Toggle Bar */}
            <div className="flex bg-gray-100 p-1 rounded-xl lg:hidden text-xs font-bold text-gray-600 border border-gray-200">
              <button
                onClick={() => setMobileView('list')}
                className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg transition-colors ${
                  mobileView === 'list' ? 'bg-white text-primary shadow-sm' : ''
                }`}
              >
                <ListIcon className="w-3.5 h-3.5" />
                <span>List</span>
              </button>
              <button
                onClick={() => setMobileView('map')}
                className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg transition-colors ${
                  mobileView === 'map' ? 'bg-white text-primary shadow-sm' : ''
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>Map</span>
              </button>
            </div>
          </div>

          {/* Filters & Sorting Panel */}
          <div className="bg-white rounded-2xl p-4 border border-gray-150 shadow-sm space-y-4">
            
            {/* Category selection scroll bar */}
            <div className="flex items-center space-x-2 overflow-x-auto pb-2 border-b border-gray-50 scrollbar-none">
              {["All", "Cafe", "Restaurant", "Fast Food", "Tea Stall", "Bakery", "Hangout Spot"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`text-xs px-3.5 py-1.5 rounded-full font-bold transition-all flex-shrink-0 ${
                    categoryFilter === cat 
                      ? 'bg-primary text-white shadow-md shadow-primary/10' 
                      : 'bg-gray-55 text-gray-600 hover:bg-gray-100 border border-gray-200/50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Sub Filters Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              
              {/* Budget filter */}
              <div>
                <label className="text-[9px] uppercase tracking-wider font-extrabold text-gray-400 block mb-1">Max Budget</label>
                <select
                  value={budgetFilter}
                  onChange={(e) => setBudgetFilter(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-gray-700 focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="All">All Budgets</option>
                  <option value="Under ₹100">Under ₹100</option>
                  <option value="₹100-₹200">₹100 – ₹200</option>
                  <option value="₹200-₹300">₹200 – ₹300</option>
                  <option value="₹300-₹500">₹300 – ₹500</option>
                  <option value="Above ₹500">Above ₹500</option>
                </select>
              </div>

              {/* Distance filter */}
              <div>
                <label className="text-[9px] uppercase tracking-wider font-extrabold text-gray-400 block mb-1">Distance</label>
                <select
                  value={distanceFilter}
                  onChange={(e) => setDistanceFilter(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-gray-700 focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="All">Any Distance</option>
                  <option value="500m">Within 500m</option>
                  <option value="1km">Within 1 km</option>
                  <option value="3km">Within 3 km</option>
                  <option value="5km">Within 5 km</option>
                </select>
              </div>

              {/* Rating filter */}
              <div>
                <label className="text-[9px] uppercase tracking-wider font-extrabold text-gray-400 block mb-1">Min Rating</label>
                <select
                  value={ratingFilter}
                  onChange={(e) => setRatingFilter(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-gray-700 focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="All">All Ratings</option>
                  <option value="3+">3+ Stars</option>
                  <option value="4+">4+ Stars</option>
                </select>
              </div>

              {/* Sorting filter */}
              <div>
                <label className="text-[9px] uppercase tracking-wider font-extrabold text-gray-400 block mb-1">Sort By</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-gray-700 focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="Nearest">Nearest First</option>
                  <option value="Lowest Budget">Lowest Budget</option>
                  <option value="Highest Budget">Highest Budget</option>
                  <option value="Highest Rating">Highest Rated</option>
                  <option value="Most Reviewed">Most Popular</option>
                </select>
              </div>

            </div>

          </div>

          {/* Budget Assistant widget */}
          <BudgetAssistant 
            cafes={cafes} 
            onApplyBudgetFilter={setStudentBudgetLimit} 
            currentBudget={studentBudgetLimit || 200}
          />

          {/* Selected Budget Assistant filter label */}
          {studentBudgetLimit !== null && (
            <div className="flex items-center space-x-2 bg-yellow-50 text-amber-900 border border-yellow-250/50 rounded-xl px-4 py-2.5 text-xs font-bold shadow-inner">
              <span>Smart Assistant active: showing places under <strong>₹{studentBudgetLimit}</strong></span>
              <button 
                onClick={handleClearBudgetLimit}
                className="p-1 hover:bg-yellow-200/50 text-amber-700 hover:text-amber-900 rounded-full ml-auto transition-colors"
                title="Clear Limit"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* List and Spinner */}
          <div className={`${mobileView === 'list' ? 'block' : 'hidden lg:block'} flex-1`}>
            {loadingCafes ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <RefreshCw className="w-8 h-8 text-primary animate-spin" />
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Loading places...</p>
              </div>
            ) : apiError ? (
              <div className="text-center py-16 bg-red-50 border border-red-200 rounded-2xl p-6">
                <AlertTriangle className="w-10 h-10 text-red-500 mx-auto mb-3" />
                <h4 className="font-bold text-red-800 text-base">Backend Connection Error</h4>
                <p className="text-xs text-red-650 mt-1 max-w-sm mx-auto">{apiError}</p>
                <button 
                  onClick={fetchCafesList}
                  className="mt-4 text-xs font-bold bg-red-650 hover:bg-red-700 text-white px-5 py-2.5 rounded-xl shadow-md transition-all"
                >
                  Retry Connection
                </button>
              </div>
            ) : cafes.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {cafes.map((cafe) => (
                  <CafeCard
                    key={cafe.id}
                    cafe={cafe}
                    onViewDetails={() => setSelectedCafeId(cafe.id)}
                    onNavigate={handleNavigate}
                    onSave={handleToggleSave}
                    isSaved={savedCafeIds.has(cafe.id)}
                    isSelected={selectedCafeId === cafe.id}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white border border-gray-150 rounded-2xl p-6">
                <SlidersHorizontal className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                <h4 className="font-bold text-gray-805 text-base">No Cafes Found</h4>
                <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">We couldn't find any places matching your filters. Try resetting the budget or categories.</p>
              </div>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN: Map container (5 cols on desktop) */}
        <div className={`lg:col-span-5 h-[65vh] lg:h-[78vh] lg:sticky lg:top-24 ${
          mobileView === 'map' ? 'block' : 'hidden lg:block'
        }`}>
          <Map
            userLocation={userLocation}
            cafes={cafes}
            selectedCafe={selectedCafe}
            onSelectCafe={(c) => setSelectedCafeId(c.id)}
            showRoute={showRoute}
          />
        </div>

      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-150 py-6 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-gray-450 font-bold uppercase tracking-widest">
          &copy; {new Date().getFullYear()} FolksFood • Student Discovery Platform
        </div>
      </footer>

      {/* Modals & Dialogs */}
      <AnimatePresence>
        {selectedCafeId && (
          <CafeDetails
            cafeId={selectedCafeId}
            onClose={() => { setSelectedCafeId(null); setShowRoute(false); }}
            onNavigate={handleNavigate}
            onSave={handleToggleSave}
            isSaved={savedCafeIds.has(selectedCafeId)}
            onAddReview={handleAddReview}
            userLocation={userLocation}
            onOpenAuth={() => triggerAuthGuard(() => {})}
          />
        )}

        {showProfileModal && (
          <UserProfileModal
            onClose={() => setShowProfileModal(false)}
            onSelectCafe={(c) => setSelectedCafeId(c.id)}
            onRefreshData={fetchCafesList}
          />
        )}

        {showAddCafeModal && (
          <AddCafeModal
            onClose={() => setShowAddCafeModal(false)}
            onSubmitCafe={handleAddCafeSubmit}
            userLocation={userLocation}
          />
        )}

        {showAuthModal && (
          <AuthModal
            onClose={() => setShowAuthModal(false)}
            onSuccess={() => {
              if (authSuccessCallback) {
                authSuccessCallback();
                setAuthSuccessCallback(null);
              }
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
