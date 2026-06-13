import { User, Cafe, Review, UserStats } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const api = {
  // Authentication
  auth: {
    signup: async (name: string, email: string, password: string, collegeName?: string): Promise<{ token: string; user: User }> => {
      const res = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ name, email, password, collegeName }),
      });
      return handleResponse(res);
    },
    login: async (email: string, password: string): Promise<{ token: string; user: User }> => {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ email, password }),
      });
      return handleResponse(res);
    },
    googleLogin: async (googleToken: string): Promise<{ token: string; user: User }> => {
      const res = await fetch(`${API_BASE_URL}/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: googleToken }),
      });
      return handleResponse(res);
    },
    getMe: async (): Promise<User> => {
      const res = await fetch(`${API_BASE_URL}/auth/me`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
  },

  // Users
  users: {
    updateProfile: async (name: string, collegeName?: string, profileImage?: string): Promise<User> => {
      const res = await fetch(`${API_BASE_URL}/users/profile`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ name, collegeName, profileImage }),
      });
      return handleResponse(res);
    },
    getStats: async (): Promise<UserStats> => {
      const res = await fetch(`${API_BASE_URL}/users/stats`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    getSaved: async (): Promise<Cafe[]> => {
      const res = await fetch(`${API_BASE_URL}/users/saved`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    getReviews: async (): Promise<Review[]> => {
      const res = await fetch(`${API_BASE_URL}/users/reviews`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    getCafes: async (): Promise<Cafe[]> => {
      const res = await fetch(`${API_BASE_URL}/users/cafes`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
  },

  // Cafes
  cafes: {
    getAll: async (filters: {
      lat?: number;
      lng?: number;
      search?: string;
      category?: string;
      budget?: string;
      distance?: string;
      rating?: string;
      sortBy?: string;
      offset?: number;
      limit?: number;
    } = {}): Promise<{ total: number; cafes: Cafe[] }> => {
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '') {
          queryParams.append(key, String(val));
        }
      });

      const res = await fetch(`${API_BASE_URL}/cafes?${queryParams.toString()}`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    getById: async (id: string): Promise<Cafe> => {
      const res = await fetch(`${API_BASE_URL}/cafes/${id}`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    create: async (cafeData: {
      name: string;
      description?: string;
      address: string;
      latitude: number;
      longitude: number;
      avgBudget: number;
      category: string;
      phone?: string;
      photos: string[];
    }): Promise<Cafe> => {
      const res = await fetch(`${API_BASE_URL}/cafes`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(cafeData),
      });
      return handleResponse(res);
    },
    approve: async (id: string, status: 'Approved' | 'Rejected'): Promise<Cafe> => {
      const res = await fetch(`${API_BASE_URL}/cafes/${id}/approve`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ status }),
      });
      return handleResponse(res);
    },
    delete: async (id: string): Promise<{ message: string; cafe: Cafe }> => {
      const res = await fetch(`${API_BASE_URL}/cafes/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
  },

  // Reviews
  reviews: {
    create: async (reviewData: {
      cafeId: string;
      rating: number;
      reviewText: string;
      imageUrl?: string;
    }): Promise<Review> => {
      const res = await fetch(`${API_BASE_URL}/reviews`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(reviewData),
      });
      return handleResponse(res);
    },
    update: async (id: string, reviewData: {
      rating: number;
      reviewText: string;
      imageUrl?: string;
    }): Promise<Review> => {
      const res = await fetch(`${API_BASE_URL}/reviews/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(reviewData),
      });
      return handleResponse(res);
    },
    delete: async (id: string): Promise<{ message: string; reviewId: string; cafeId: string }> => {
      const res = await fetch(`${API_BASE_URL}/reviews/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
  },

  // Saved Cafes (Alternate endpoint)
  savedCafes: {
    save: async (cafeId: string): Promise<{ message: string; saved: boolean }> => {
      const res = await fetch(`${API_BASE_URL}/saved-cafes`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ cafeId }),
      });
      return handleResponse(res);
    },
    unsave: async (cafeId: string): Promise<{ message: string; saved: boolean }> => {
      const res = await fetch(`${API_BASE_URL}/saved-cafes/${cafeId}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
  },

  // Search autocomplete
  search: {
    suggest: async (query: string): Promise<{ suggestions: Array<{ text: string; type: string; value: string }>; cafes: Cafe[] }> => {
      const res = await fetch(`${API_BASE_URL}/search?query=${encodeURIComponent(query)}`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
  },
};
