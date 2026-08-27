import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

export const api = {
  get: async (endpoint) => {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Accept': 'application/json'
      }
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const error = new Error(data.error || data.message || 'Request failed');
      error.response = { data, status: res.status };
      throw error;
    }
    return { data, status: res.status };
  },

  post: async (endpoint, payload) => {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload || {})
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const error = new Error(data.error || data.message || 'Request failed');
      error.response = { data, status: res.status };
      throw error;
    }
    return { data, status: res.status };
  },

  put: async (endpoint, payload) => {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload || {})
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const error = new Error(data.error || data.message || 'Request failed');
      error.response = { data, status: res.status };
      throw error;
    }
    return { data, status: res.status };
  },

  delete: async (endpoint) => {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: {
        'Accept': 'application/json'
      }
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const error = new Error(data.error || data.message || 'Request failed');
      error.response = { data, status: res.status };
      throw error;
    }
    return { data, status: res.status };
  }
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [flash, setFlash] = useState({ success: null, error: null });

  const fetchCurrentUser = async () => {
    try {
      const response = await api.get('/current-user');
      if (response.data && response.data.currentUser) {
        const user = response.data.currentUser;
        setCurrentUser({
          ...user,
          role: user.role || 'user'
        });
        setWishlist(user.wishlist || []);
      } else {
        setCurrentUser(null);
        setWishlist([]);
      }
    } catch (err) {
      setCurrentUser(null);
      setWishlist([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await api.post('/login', { email, password });
      if (res.data && res.data.user) {
        const user = res.data.user;
        setCurrentUser({
          ...user,
          role: user.role || 'user'
        });
        setWishlist(user.wishlist || []);
        setFlash({ success: res.data.message || 'Welcome back!', error: null });
        return { success: true };
      }
      return { success: false, error: 'Login failed' };
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.response?.data?.message || err.message || 'Login failed';
      setFlash({ success: null, error: errorMsg });
      return { success: false, error: errorMsg };
    }
  };

  const register = async (email, password, username) => {
    try {
      const res = await api.post('/register', { email, password, username });
      if (res.data && res.data.user) {
        const user = res.data.user;
        setCurrentUser({
          ...user,
          role: user.role || 'user'
        });
        setWishlist(user.wishlist || []);
        setFlash({ success: res.data.message || 'Welcome to Wanderlust!', error: null });
        return { success: true };
      }
      return { success: false, error: 'Registration failed' };
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.response?.data?.message || err.message || 'Registration failed';
      setFlash({ success: null, error: errorMsg });
      return { success: false, error: errorMsg };
    }
  };

  const logout = async () => {
    try {
      await api.get('/logout');
      setCurrentUser(null);
      setWishlist([]);
      setFlash({ success: 'Logged out successfully', error: null });
    } catch (err) {
      setCurrentUser(null);
      setWishlist([]);
      setFlash({ success: 'Logged out successfully', error: null });
    }
  };

  // Toggle wishlist helper
  const toggleWishlist = async (listingId) => {
    if (!currentUser) {
      setFlash({ success: null, error: 'Please login to save to wishlist.' });
      return false;
    }
    const isFav = wishlist.includes(listingId);
    try {
      if (isFav) {
        await api.delete(`/listings/${listingId}/favorite`);
        setWishlist((prev) => prev.filter((id) => id !== listingId));
        setFlash({ success: 'Removed from wishlist.', error: null });
      } else {
        await api.post(`/listings/${listingId}/favorite`);
        setWishlist((prev) => [...prev, listingId]);
        setFlash({ success: 'Listing added to wishlist.', error: null });
      }
      return true;
    } catch (err) {
      setFlash({ success: null, error: err.response?.data?.error || 'Failed to update wishlist' });
      return false;
    }
  };

  const clearFlash = () => {
    setFlash({ success: null, error: null });
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        wishlist,
        toggleWishlist,
        loading,
        flash,
        setFlash,
        clearFlash,
        login,
        register,
        logout,
        fetchCurrentUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
