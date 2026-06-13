import React, { useState, useEffect, useRef } from 'react';
import { X, Mail, Lock, User as UserIcon, GraduationCap } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
  onClose: () => void;
  onSuccess?: () => void;
}

export default function AuthModal({ onClose, onSuccess }: AuthModalProps) {
  const { login, signup, googleLogin } = useAuth();
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');
  
  // Form values
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [collegeName, setCollegeName] = useState('');
  
  // Status states
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleSdkLoaded, setGoogleSdkLoaded] = useState(false);

  const googleBtnRef = useRef<HTMLDivElement>(null);

  // Initialize Google Sign-In
  useEffect(() => {
    const initializeGoogle = () => {
      // Check if google accounts script is loaded
      if (window.google?.accounts?.id) {
        setGoogleSdkLoaded(true);
        try {
          const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || 'placeholder-google-client-id.apps.googleusercontent.com';
          
          window.google.accounts.id.initialize({
            client_id: clientId,
            callback: async (response: any) => {
              setError(null);
              setLoading(true);
              try {
                await googleLogin(response.credential);
                if (onSuccess) onSuccess();
                onClose();
              } catch (err: any) {
                console.error(err);
                setError(err.message || 'Google Sign-In failed');
              } finally {
                setLoading(false);
              }
            },
          });

          if (googleBtnRef.current) {
            window.google.accounts.id.renderButton(googleBtnRef.current, {
              theme: 'outline',
              size: 'large',
              width: 320,
              type: 'standard',
              shape: 'pill',
            });
          }
        } catch (err) {
          console.warn('Error loading Google Auth button:', err);
        }
      }
    };

    // Retry checking if script is loading async
    const interval = setInterval(() => {
      if (window.google?.accounts?.id) {
        initializeGoogle();
        clearInterval(interval);
      }
    }, 500);

    initializeGoogle();

    return () => clearInterval(interval);
  }, [activeTab, googleSdkLoaded]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (activeTab === 'login') {
        await login(email, password);
      } else {
        await signup(name, email, password, collegeName);
      }
      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Mock Google sign in for development fallback
  const handleMockGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      // In mock mode, we pass a simulated JWT containing basic user details
      const mockPayload = {
        email: email || 'student@rvce.edu',
        name: name || 'Likith Kumar',
        picture: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Likith',
      };
      
      // Construct a dummy token that the backend can parse in development mode
      const dummyHeader = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
      const dummyPayload = btoa(JSON.stringify(mockPayload));
      const mockJwtToken = `${dummyHeader}.${dummyPayload}.dummy_signature`;
      
      await googleLogin(mockJwtToken);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Mock Google login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[3000] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      {/* Backdrop */}
      <div className="absolute inset-0" onClick={onClose}></div>

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden z-10 border border-gray-100 flex flex-col p-6 sm:p-8"
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 hover:bg-gray-100 text-gray-400 hover:text-gray-600 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Logo and Titles */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center text-white mx-auto shadow-lg shadow-primary/20 mb-3">
            <span className="text-2xl font-black">F</span>
          </div>
          <h2 className="text-2xl font-black text-gray-900">
            {activeTab === 'login' ? 'Welcome Back!' : 'Join FolksFood'}
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            {activeTab === 'login' 
              ? 'Find and review student-friendly eating spots near you.' 
              : 'Sign up to start saving cafes, leaving reviews, and adding spots.'}
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-gray-100 p-1 rounded-xl text-xs font-bold text-gray-600 border border-gray-200/50 mb-5">
          <button
            onClick={() => { setActiveTab('login'); setError(null); }}
            className={`flex-1 py-2 rounded-lg transition-colors ${
              activeTab === 'login' ? 'bg-white text-primary shadow-sm' : ''
            }`}
          >
            Log In
          </button>
          <button
            onClick={() => { setActiveTab('signup'); setError(null); }}
            className={`flex-1 py-2 rounded-lg transition-colors ${
              activeTab === 'signup' ? 'bg-white text-primary shadow-sm' : ''
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Errors */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-semibold text-primary">
            {error}
          </div>
        )}

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {activeTab === 'signup' && (
            <>
              {/* Name */}
              <div>
                <label className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400 block mb-1">Full Name</label>
                <div className="relative flex items-center bg-gray-50 border border-gray-200 focus-within:border-primary focus-within:bg-white rounded-xl transition-all">
                  <UserIcon className="w-4 h-4 text-gray-400 ml-3.5" />
                  <input
                    type="text"
                    required
                    placeholder="John Doe"
                    className="w-full bg-transparent px-3 py-2.5 text-xs focus:outline-none text-gray-800 placeholder-gray-400"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>

              {/* College Name */}
              <div>
                <label className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400 block mb-1">College/University</label>
                <div className="relative flex items-center bg-gray-50 border border-gray-200 focus-within:border-primary focus-within:bg-white rounded-xl transition-all">
                  <GraduationCap className="w-4 h-4 text-gray-400 ml-3.5" />
                  <input
                    type="text"
                    placeholder="e.g. RVCE Bangalore"
                    className="w-full bg-transparent px-3 py-2.5 text-xs focus:outline-none text-gray-800 placeholder-gray-400"
                    value={collegeName}
                    onChange={(e) => setCollegeName(e.target.value)}
                  />
                </div>
              </div>
            </>
          )}

          {/* Email */}
          <div>
            <label className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400 block mb-1">Email Address</label>
            <div className="relative flex items-center bg-gray-50 border border-gray-200 focus-within:border-primary focus-within:bg-white rounded-xl transition-all">
              <Mail className="w-4 h-4 text-gray-400 ml-3.5" />
              <input
                type="email"
                required
                placeholder="name@college.edu"
                className="w-full bg-transparent px-3 py-2.5 text-xs focus:outline-none text-gray-800 placeholder-gray-400"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400 block mb-1">Password</label>
            <div className="relative flex items-center bg-gray-50 border border-gray-200 focus-within:border-primary focus-within:bg-white rounded-xl transition-all">
              <Lock className="w-4 h-4 text-gray-400 ml-3.5" />
              <input
                type="password"
                required
                placeholder="••••••••"
                className="w-full bg-transparent px-3 py-2.5 text-xs focus:outline-none text-gray-800 placeholder-gray-400"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {/* Action button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-primary-dark disabled:bg-red-400 text-white font-bold py-2.5 px-4 rounded-xl shadow-md shadow-primary/20 transition-all text-xs active:scale-98 mt-2"
          >
            {loading ? 'Authenticating...' : activeTab === 'login' ? 'Log In' : 'Sign Up'}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center my-5">
          <div className="flex-grow border-t border-gray-200"></div>
          <span className="text-[10px] font-bold text-gray-400 px-3 uppercase tracking-wider">Or Connect With</span>
          <div className="flex-grow border-t border-gray-200"></div>
        </div>

        {/* Social Authentication */}
        <div className="flex flex-col items-center justify-center space-y-3">
          {/* Real Google Button Container */}
          <div 
            ref={googleBtnRef} 
            id="google-signin-btn" 
            className={`${googleSdkLoaded ? 'block' : 'hidden'} w-full flex justify-center`}
          ></div>

          {/* Fallback button if Google SDK is offline or for Quick Test */}
          {(!googleSdkLoaded || import.meta.env.DEV) && (
            <button
              onClick={handleMockGoogleLogin}
              className="w-full max-w-[320px] flex items-center justify-center space-x-2 border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 py-2 px-4 rounded-full text-xs font-bold transition-all shadow-sm"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#EA4335" d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.68 1.54 14.98 1 12 1 7.35 1 3.37 3.67 1.39 7.56l3.89 3.02c.91-2.73 3.48-4.54 6.72-4.54z"/>
                <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.46c-.29 1.48-1.14 2.73-2.4 3.58l3.73 2.89c2.18-2.01 3.7-4.99 3.7-8.62z"/>
                <path fill="#FBBC05" d="M5.28 14.58c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29L1.39 6.98C.5 8.78 0 10.78 0 12.92s.5 4.14 1.39 5.94l3.89-4.28z"/>
                <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.73-2.89c-1.1.74-2.51 1.18-4.23 1.18-3.24 0-5.81-1.81-6.72-4.54L1.39 16.86C3.37 20.33 7.35 23 12 23z"/>
              </svg>
              <span>{loading ? 'Connecting...' : 'One-Click Student Demo Login'}</span>
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
