import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Plus, User, Coffee, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Cafe } from '../types';

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  locationText: string;
  onTriggerLocationDetect: () => void;
  onOpenProfile: () => void;
  onOpenAuth: () => void;
  onOpenAddCafe: () => void;
  onSelectCafeFromSearch: (cafe: Cafe) => void;
}

export default function Navbar({ 
  searchQuery, 
  onSearchChange, 
  locationText, 
  onTriggerLocationDetect, 
  onOpenProfile,
  onOpenAuth, 
  onOpenAddCafe,
  onSelectCafeFromSearch
}: NavbarProps) {
  const { user } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<Array<{ text: string; type: string; value: string; cafe?: Cafe }>>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  // Monitor scrolling to toggle background styles
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close suggestions on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Generate suggestions based on server-side search query
  useEffect(() => {
    if (!searchQuery || searchQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      try {
        const data = await api.search.suggest(searchQuery);
        // Map suggestions to include the cafe object where applicable
        const mappedSuggestions = data.suggestions.map(sug => {
          if (sug.type === 'name') {
            const foundCafe = data.cafes.find(c => c.name === sug.value);
            return { ...sug, cafe: foundCafe };
          }
          return sug;
        });
        setSuggestions(mappedSuggestions);
      } catch (err) {
        console.error('Error fetching search suggestions:', err);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const handleSuggestionClick = (sug: { text: string; type: string; value: string; cafe?: Cafe }) => {
    if (sug.type === 'name' && sug.cafe) {
      onSelectCafeFromSearch(sug.cafe);
    } else {
      onSearchChange(sug.value);
    }
    setShowSuggestions(false);
  };

  const clearSearch = () => {
    onSearchChange('');
    setShowSuggestions(false);
  };

  return (
    <nav className={`fixed top-0 left-0 w-full z-[2000] transition-all duration-300 ${
      isScrolled 
        ? 'bg-white/95 backdrop-blur-md shadow-md py-3' 
        : 'bg-transparent py-4'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          
          {/* Logo */}
          <div className="flex items-center space-x-2 cursor-pointer flex-shrink-0" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/30 transition-transform hover:scale-105">
              <Coffee className="w-6 h-6 fill-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-gray-900 hidden sm:inline-block">
              Folks<span className="text-primary">Food</span>
            </span>
          </div>

          {/* Search bar and Autocomplete */}
          <div className="flex-1 max-w-lg relative" ref={containerRef}>
            <div className="relative flex items-center bg-gray-50 hover:bg-gray-100/80 focus-within:bg-white focus-within:ring-2 focus-within:ring-primary/20 border border-gray-200 focus-within:border-primary rounded-xl transition-all duration-200 shadow-sm">
              <Search className="w-4 h-4 text-gray-400 ml-3.5 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search cafe, area, college, landmark..."
                className="w-full bg-transparent px-3 py-2 text-xs focus:outline-none text-gray-800 placeholder-gray-400"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
              />
              {searchQuery && (
                <button onClick={clearSearch} className="p-1 hover:bg-gray-200 rounded-full mr-2 text-gray-400 hover:text-gray-600 transition-colors">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Autocomplete Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 w-full mt-2 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-[2010] animate-in fade-in slide-in-from-top-1 duration-200">
                {suggestions.map((sug, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleSuggestionClick(sug)}
                    className="flex items-center space-x-3 px-4 py-2.5 hover:bg-gray-50 cursor-pointer border-b last:border-0 border-gray-50 transition-colors"
                  >
                    <Search className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                    <div className="flex-1 text-xs text-gray-700 font-medium truncate">
                      {sug.text}
                    </div>
                    <span className="text-[9px] bg-gray-100 text-gray-500 font-semibold px-2 py-0.5 rounded-full uppercase">
                      {sug.type}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Location and Profile Actions */}
          <div className="flex items-center space-x-2 sm:space-x-3 flex-shrink-0">
            {/* Location Indicator */}
            <button
              onClick={onTriggerLocationDetect}
              className="flex items-center space-x-1.5 px-3 py-2 hover:bg-gray-100/80 active:bg-gray-200/50 rounded-xl transition-all border border-gray-200 shadow-sm bg-white"
              title="Detect Location"
            >
              <MapPin className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs font-semibold text-gray-700 max-w-[80px] sm:max-w-[120px] truncate">
                {locationText || "Locating..."}
              </span>
            </button>

            {/* Add Cafe Button */}
            <button
              onClick={onOpenAddCafe}
              className="flex items-center space-x-1.5 bg-primary hover:bg-primary-dark active:scale-95 text-white font-bold px-3 py-2 rounded-xl shadow-md shadow-primary/20 transition-all text-xs"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden md:inline">Add Cafe</span>
            </button>

            {/* User Profile */}
            {user ? (
              <button
                onClick={onOpenProfile}
                className="w-9 h-9 rounded-xl border border-gray-200 flex items-center justify-center overflow-hidden active:scale-95 transition-all shadow-sm bg-white"
                title="User Profile"
              >
                <img 
                  src={user.profile_image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`} 
                  alt={user.name} 
                  className="w-full h-full object-cover"
                />
              </button>
            ) : (
              <button
                onClick={onOpenAuth}
                className="w-9 h-9 rounded-xl bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-600 hover:text-primary hover:border-primary-light active:scale-95 transition-all shadow-sm"
                title="Log In / Sign Up"
              >
                <User className="w-4 h-4" />
              </button>
            )}
          </div>

        </div>
      </div>
    </nav>
  );
}
