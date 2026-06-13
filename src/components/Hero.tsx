import React from 'react';
import { Compass, Plus } from 'lucide-react';
import { motion } from 'framer-motion';

interface HeroProps {
  onExploreClick: () => void;
  onAddCafeClick: () => void;
}

export default function Hero({ onExploreClick, onAddCafeClick }: HeroProps) {
  return (
    <div className="relative min-h-[75vh] flex items-center justify-center overflow-hidden bg-gray-50 pt-20">
      
      {/* Decorative animated background elements */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-red-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-amber-100 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-pulse delay-700"></div>
      <div className="absolute top-1/3 right-1/4 w-60 h-60 bg-yellow-100 rounded-full mix-blend-multiply filter blur-2xl opacity-20 animate-pulse delay-1000"></div>

      {/* Large food background pattern */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center opacity-[0.06] pointer-events-none"
        style={{ 
          backgroundImage: `url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=1600')`,
        }}
      ></div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
        
        {/* Rating chip */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center space-x-2 bg-white/95 px-4 py-1.5 rounded-full border border-gray-150 shadow-sm text-xs font-semibold text-gray-700 glass"
        >
          <span className="text-primary font-bold">★ 4.8+</span>
          <span className="text-gray-300">|</span>
          <span>Loved by 10,000+ Students</span>
          <span className="text-gray-300">|</span>
          <span className="text-amber-500 font-bold">₹ Budget Friendly</span>
        </motion.div>

        {/* Heading */}
        <div className="space-y-4">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl sm:text-6xl font-extrabold tracking-tight text-gray-900 leading-tight"
          >
            Find <span className="text-primary relative inline-block font-black">Budget-Friendly<span className="absolute bottom-2 left-0 w-full h-2 bg-primary/10 -z-10 rounded-full"></span></span> Cafes Near You
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="max-w-2xl mx-auto text-sm sm:text-lg text-gray-600 font-semibold leading-relaxed"
          >
            Discover affordable cafes, restaurants, tea stalls, and student hangout spots around your college campus. Eat big, spend small.
          </motion.p>
        </div>

        {/* Action Buttons */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2"
        >
          <button
            onClick={onExploreClick}
            className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-primary hover:bg-primary-dark text-white font-bold px-8 py-3.5 rounded-2xl shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all text-sm group"
          >
            <Compass className="w-4.5 h-4.5 group-hover:rotate-45 transition-transform duration-300" />
            <span>Explore Nearby</span>
          </button>
          
          <button
            onClick={onAddCafeClick}
            className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-white hover:bg-gray-55 border border-gray-200 text-gray-800 font-bold px-8 py-3.5 rounded-2xl shadow-md transition-all text-sm"
          >
            <Plus className="w-4.5 h-4.5 text-primary" />
            <span>Add New Cafe</span>
          </button>
        </motion.div>

        {/* Quick Stats Grid */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-10 border-t border-gray-200/60"
        >
          <div className="bg-white/60 p-4 rounded-2xl border border-gray-150/50 glass">
            <p className="text-2xl font-bold text-primary">₹60+</p>
            <p className="text-xs text-gray-500 font-semibold">Average Meal Price</p>
          </div>
          <div className="bg-white/60 p-4 rounded-2xl border border-gray-150/50 glass">
            <p className="text-2xl font-bold text-gray-900">500m</p>
            <p className="text-xs text-gray-500 font-semibold">Walking Distance</p>
          </div>
          <div className="bg-white/60 p-4 rounded-2xl border border-gray-150/50 glass">
            <p className="text-2xl font-bold text-gray-900">6+</p>
            <p className="text-xs text-gray-500 font-semibold">Food Categories</p>
          </div>
          <div className="bg-white/60 p-4 rounded-2xl border border-gray-150/50 glass">
            <p className="text-2xl font-bold text-green-600">★ 4.5</p>
            <p className="text-xs text-gray-500 font-semibold">Top Rated Spots</p>
          </div>
        </motion.div>
        
      </div>
      
      {/* Wave Divider */}
      <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-none z-10">
        <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="relative block w-full h-[30px] text-gray-50 fill-current">
          <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V0C26.9,8.75,57.05,18.3,84.77,25.43Z"></path>
        </svg>
      </div>

    </div>
  );
}
