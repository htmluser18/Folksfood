import React, { useState } from 'react';
import { X, Plus, AlertCircle, MapPin, Coffee } from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../services/api';
import { Cafe } from '../types';

interface AddCafeModalProps {
  onClose: () => void;
  onSubmitCafe: (newCafe: Cafe) => void;
  userLocation: { lat: number; lng: number } | null;
}

export default function AddCafeModal({ 
  onClose, 
  onSubmitCafe, 
  userLocation 
}: AddCafeModalProps) {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [category, setCategory] = useState('Cafe');
  const [avgBudget, setAvgBudget] = useState('150');
  const [description, setDescription] = useState('');
  const [phone, setPhone] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [coordsOption, setCoordsOption] = useState<'current' | 'manual'>('current');
  const [manualLat, setManualLat] = useState('');
  const [manualLng, setManualLng] = useState('');
  
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const categories = ["Cafe", "Restaurant", "Fast Food", "Tea Stall", "Bakery", "Hangout Spot"];

  // Default preset images matching categories
  const categoryPresetImages: Record<string, string> = {
    "Cafe": "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&q=80&w=800",
    "Restaurant": "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&q=80&w=800",
    "Fast Food": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=800",
    "Tea Stall": "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&q=80&w=800",
    "Bakery": "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=800",
    "Hangout Spot": "https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?auto=format&fit=crop&q=80&w=800",
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    // Determine latitude/longitude
    let lat = userLocation?.lat || 12.9238;
    let lng = userLocation?.lng || 77.4987;

    if (coordsOption === 'manual' && manualLat && manualLng) {
      lat = parseFloat(manualLat);
      lng = parseFloat(manualLng);
      if (isNaN(lat) || isNaN(lng)) {
        setError('Please enter valid numeric latitude and longitude');
        setLoading(false);
        return;
      }
    } else {
      // Add a tiny random offset so it doesn't overlap exactly with the user position marker
      lat += (Math.random() - 0.5) * 0.003;
      lng += (Math.random() - 0.5) * 0.003;
    }

    const mainImg = imageUrl.trim() || categoryPresetImages[category] || categoryPresetImages["Cafe"];

    try {
      const createdCafe = await api.cafes.create({
        name,
        description,
        address,
        latitude: lat,
        longitude: lng,
        avgBudget: parseInt(avgBudget, 10) || 150,
        category,
        phone,
        photos: [mainImg]
      });

      onSubmitCafe(createdCafe);
      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to submit cafe to the server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[3000] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      {/* Backdrop */}
      <div className="absolute inset-0" onClick={onClose}></div>

      {/* Modal Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden z-10 border border-gray-100 flex flex-col my-8"
      >
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-150 flex-shrink-0 bg-white">
          <div className="flex items-center space-x-2">
            <div className="p-1 bg-red-50 text-primary rounded-lg">
              <Coffee className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-gray-900">Submit a New Cafe</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full text-gray-500 hover:text-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content/Form */}
        {success ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <Plus className="w-8 h-8 rotate-45" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Submitted Successfully!</h3>
            <p className="text-xs text-gray-500 max-w-sm mx-auto">
              Your cafe suggestion has been submitted and is currently <strong>Pending Approval</strong>. It will show up in the admin verification queue!
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto max-h-[70vh]">
            
            {/* Warning Info */}
            <div className="bg-amber-50 border border-amber-250 rounded-2xl p-3 flex items-start space-x-2 text-amber-800 text-[11px]">
              <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
              <span>
                Contributions keep FolksFood up-to-date! Added places will immediately appear in the database and require admin verification before general display.
              </span>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-semibold text-primary">
                {error}
              </div>
            )}

            {/* Cafe Name */}
            <div>
              <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Cafe / Place Name *</label>
              <input
                type="text"
                required
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary placeholder-gray-400"
                placeholder="e.g. The Rock Garden Cafe"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            {/* Category and Average Cost */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Category *</label>
                <select
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-gray-700 font-semibold"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {categories.map((cat, idx) => (
                    <option key={idx} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Avg Cost / Person (₹) *</label>
                <input
                  type="number"
                  required
                  min="10"
                  max="2000"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary placeholder-gray-400 font-semibold"
                  placeholder="e.g. 150"
                  value={avgBudget}
                  onChange={(e) => setAvgBudget(e.target.value)}
                />
              </div>
            </div>

            {/* Address */}
            <div>
              <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Address / Location Landmark *</label>
              <input
                type="text"
                required
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary placeholder-gray-400"
                placeholder="e.g. Opposite College Gate 3, Sector 12"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            {/* Location Coordinate Pin Option */}
            <div className="border border-gray-150 rounded-2xl p-3.5 space-y-2.5">
              <span className="text-[10px] text-gray-500 uppercase font-bold block">Map Location Coordinates</span>
              
              <div className="flex space-x-4">
                <label className="flex items-center space-x-1.5 cursor-pointer text-xs text-gray-700 font-semibold">
                  <input
                    type="radio"
                    name="coordsOption"
                    value="current"
                    checked={coordsOption === 'current'}
                    onChange={() => setCoordsOption('current')}
                    className="accent-primary"
                  />
                  <span>Pin near my Location</span>
                </label>

                <label className="flex items-center space-x-1.5 cursor-pointer text-xs text-gray-700 font-semibold">
                  <input
                    type="radio"
                    name="coordsOption"
                    value="manual"
                    checked={coordsOption === 'manual'}
                    onChange={() => setCoordsOption('manual')}
                    className="accent-primary"
                  />
                  <span>Manual Coordinates</span>
                </label>
              </div>

              {coordsOption === 'current' ? (
                <div className="flex items-center space-x-2 text-[11px] text-gray-500 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-primary" />
                  <span>
                    {userLocation 
                      ? `Coordinates Locked: Lat ${userLocation.lat.toFixed(4)}, Lng ${userLocation.lng.toFixed(4)}` 
                      : "Locating you... Will use default college hub coordinates if unavailable."
                    }
                  </span>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="text-[9px] text-gray-400 uppercase font-bold block mb-1">Latitude</label>
                    <input
                      type="number"
                      step="any"
                      required={coordsOption === 'manual'}
                      className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                      placeholder="e.g. 12.9238"
                      value={manualLat}
                      onChange={(e) => setManualLat(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-[9px] text-gray-400 uppercase font-bold block mb-1">Longitude</label>
                    <input
                      type="number"
                      step="any"
                      required={coordsOption === 'manual'}
                      className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                      placeholder="e.g. 77.4987"
                      value={manualLng}
                      onChange={(e) => setManualLng(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Short Description *</label>
              <textarea
                rows={2}
                required
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary placeholder-gray-400"
                placeholder="What is special about this place? (e.g. famous for chai, has fast WiFi, student discount options)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* Contact Number */}
            <div>
              <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Contact Number (optional)</label>
              <input
                type="text"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary placeholder-gray-400"
                placeholder="e.g. +91 99999 88888"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            {/* Image URL */}
            <div>
              <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Photo Image URL (optional)</label>
              <input
                type="url"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary placeholder-gray-400"
                placeholder="Paste an Unsplash image URL or leave blank for preset"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
            </div>

            {/* Submit buttons */}
            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 bg-white hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-primary hover:bg-primary-dark disabled:bg-red-400 text-white rounded-xl text-xs font-bold shadow-md shadow-primary/10 transition-colors"
              >
                {loading ? 'Submitting...' : 'Submit Cafe'}
              </button>
            </div>

          </form>
        )}
      </motion.div>
    </div>
  );
}
