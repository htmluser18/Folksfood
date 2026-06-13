import React from 'react';
import { Star, MapPin, Heart, Navigation, Info, BadgeAlert } from 'lucide-react';
import { motion } from 'framer-motion';
import { Cafe } from '../types';

interface CafeCardProps {
  cafe: Cafe;
  onViewDetails: (cafe: Cafe) => void;
  onNavigate: (cafe: Cafe) => void;
  onSave: (cafe: Cafe) => void;
  isSaved: boolean;
  isSelected: boolean;
}

export default function CafeCard({ 
  cafe, 
  onViewDetails, 
  onNavigate, 
  onSave, 
  isSaved, 
  isSelected 
}: CafeCardProps) {
  const {
    name,
    category,
    avg_budget,
    rating_average,
    review_count,
    address,
    description,
    images = [],
    image_url,
    approval_status,
    distanceKm
  } = cafe;

  const cardImage = (images && images.length > 0)
    ? images[0]
    : (image_url || "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=600");

  const distanceText = distanceKm !== undefined && distanceKm !== null
    ? (distanceKm < 1 ? `${Math.round(distanceKm * 1000)}m` : `${distanceKm.toFixed(1)} km`)
    : '';

  const isPending = approval_status === 'Pending';

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3 }}
      className={`bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border transition-all duration-300 flex flex-col justify-between h-full ${
        isSelected ? 'border-primary ring-2 ring-red-100 bg-red-50/10' : 'border-gray-150'
      }`}
    >
      <div className="relative group overflow-hidden h-44 cursor-pointer" onClick={() => onViewDetails(cafe)}>
        {/* Cafe Image */}
        <img 
          src={cardImage} 
          alt={name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 bg-gray-50"
          loading="lazy"
        />

        {/* Overlay Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-85"></div>

        {/* Category Tag */}
        <span className="absolute top-3 left-3 bg-white/95 backdrop-blur text-gray-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-sm">
          {category}
        </span>

        {/* Pending Approval Badge */}
        {isPending && (
          <span className="absolute top-3 right-3 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm flex items-center space-x-1 animate-pulse">
            <BadgeAlert className="w-3 h-3" />
            <span>Pending Verification</span>
          </span>
        )}

        {/* Distance Tag */}
        {distanceText && (
          <span className="absolute bottom-3 left-3 text-white text-xs font-semibold flex items-center space-x-1">
            <MapPin className="w-3.5 h-3.5 text-primary fill-primary" />
            <span>{distanceText}</span>
          </span>
        )}

        {/* Open Status Badge */}
        <span className="absolute bottom-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm bg-green-500 text-white">
          Open
        </span>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        
        {/* Name and Rating */}
        <div className="cursor-pointer" onClick={() => onViewDetails(cafe)}>
          <div className="flex justify-between items-start gap-1">
            <h4 className="font-bold text-gray-900 text-base line-clamp-1 hover:text-primary transition-colors">
              {name}
            </h4>
            <div className="flex items-center space-x-0.5 bg-green-600 text-white text-xs font-bold px-1.5 py-0.5 rounded flex-shrink-0">
              <span>{rating_average}</span>
              <Star className="w-3 h-3 fill-white" />
            </div>
          </div>

          <p className="text-xs text-gray-400 mt-0.5 font-semibold">
            {review_count} reviews • {address}
          </p>

          <p className="text-xs text-gray-600 line-clamp-2 mt-2 leading-relaxed font-normal">
            {description}
          </p>
        </div>

        {/* Budget and Action Bar */}
        <div className="mt-4 pt-3 border-t border-gray-100 flex flex-col gap-3">
          
          {/* Price details */}
          <div className="flex justify-between items-center text-xs">
            <span className="text-gray-500 font-semibold">Avg Budget:</span>
            <span className="font-bold text-gray-900">₹{avg_budget} / person</span>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between items-center gap-1.5 pt-1">
            
            {/* View Details */}
            <button
              onClick={() => onViewDetails(cafe)}
              className="flex-1 flex items-center justify-center space-x-1 py-2 rounded-xl text-xs font-semibold text-gray-700 bg-gray-50 hover:bg-gray-100 transition-colors border border-gray-200"
            >
              <Info className="w-3.5 h-3.5" />
              <span>Details</span>
            </button>

            {/* Navigate */}
            <button
              onClick={() => onNavigate(cafe)}
              className="flex-1 flex items-center justify-center space-x-1 py-2 rounded-xl text-xs font-semibold text-white bg-primary hover:bg-primary-dark transition-colors shadow-sm shadow-primary/10"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Navigate</span>
            </button>

            {/* Bookmark */}
            <button
              onClick={() => onSave(cafe)}
              className={`p-2 rounded-xl border transition-all ${
                isSaved 
                  ? 'border-red-200 bg-red-50 text-primary shadow-inner scale-105' 
                  : 'border-gray-200 text-gray-400 hover:text-gray-600 hover:bg-gray-50'
              }`}
              title={isSaved ? "Saved" : "Save Place"}
            >
              <Heart className={`w-4 h-4 ${isSaved ? 'fill-primary text-primary' : ''}`} />
            </button>

          </div>

        </div>

      </div>
    </motion.div>
  );
}
