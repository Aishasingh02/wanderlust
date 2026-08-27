import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api, useAuth } from '../context/AuthContext';

const Wishlist = () => {
  const { toggleWishlist } = useAuth();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchWishlist = async () => {
    try {
      const response = await api.get('/my-wishlist');
      setWishlistItems(response.data.wishlist || []);
    } catch (err) {
      console.error('Error fetching wishlist:', err);
      setError('Failed to load your wishlist');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const handleRemove = async (listingId) => {
    await toggleWishlist(listingId);
    setWishlistItems((prev) => prev.filter((item) => (item._id || item.id) !== listingId));
  };

  if (loading) {
    return (
      <div className="text-center my-5 py-5">
        <div className="spinner-border" style={{ color: 'var(--primary)', width: '3rem', height: '3rem' }} role="status">
          <span className="visually-hidden">Loading wishlist...</span>
        </div>
        <p className="mt-3 text-muted fw-semibold">Loading your saved places...</p>
      </div>
    );
  }

  return (
    <div className="wishlist-page-container py-4">
      <div className="page-header-container mb-4">
        <div>
          <h2 className="page-header-title">
            <i className="fa-solid fa-heart text-danger me-2"></i>
            My Wishlist
          </h2>
          <p className="text-muted mb-0 mt-1">Stays and destinations you've saved for future travels</p>
        </div>
        <span className="listings-count-badge">
          {wishlistItems.length} {wishlistItems.length === 1 ? 'saved place' : 'saved places'}
        </span>
      </div>

      {error && (
        <div className="alert alert-danger p-3 rounded-3" role="alert">
          <i className="fa-solid fa-circle-exclamation me-2"></i>
          {error}
        </div>
      )}

      {wishlistItems.length === 0 ? (
        <div className="text-center py-5 my-4 bg-white border rounded-4 shadow-sm p-4">
          <i className="fa-regular fa-heart fs-1 text-muted mb-3"></i>
          <h4>Your wishlist is empty</h4>
          <p className="text-muted">Explore our collection of stays and click the heart icon to save your favorites.</p>
          <Link to="/listings" className="btn-wanderlust-primary mt-2">
            Explore All Listings
          </Link>
        </div>
      ) : (
        <div className="row g-4 row-cols-lg-3 row-cols-md-2 row-cols-1">
          {wishlistItems.map((listing) => {
            const listId = listing._id || listing.id;
            const imageUrl =
              listing.image?.url ||
              (typeof listing.image === 'string' ? listing.image : '') ||
              'https://images.unsplash.com/photo-1625505826533-5c80aca7d157?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=60';

            return (
              <div className="col" key={listId}>
                <div className="listing-card-modern">
                  <div className="listing-image-wrapper">
                    <img
                      src={imageUrl}
                      alt={listing.title}
                      loading="lazy"
                    />
                  </div>
                  <div className="listing-card-body">
                    <h3 className="listing-title" title={listing.title}>
                      {listing.title}
                    </h3>
                    <div className="listing-location">
                      <i className="fa-solid fa-location-dot text-danger"></i>
                      <span>
                        {listing.location ? `${listing.location}, ` : ''}
                        {listing.country || ''}
                      </span>
                    </div>
                    <div className="listing-price-container mb-3">
                      <span className="listing-price">
                        &#8377; {listing.price ? Number(listing.price).toLocaleString('en-IN') : '0'}
                      </span>
                      <span className="listing-price-unit">/ night</span>
                    </div>

                    <div className="d-flex gap-2">
                      <Link to={`/listings/${listId}`} className="btn btn-sm btn-dark flex-grow-1 rounded-pill">
                        View Listing
                      </Link>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger rounded-pill px-3"
                        title="Remove from Wishlist"
                        onClick={() => handleRemove(listId)}
                      >
                        <i className="fa-solid fa-trash-can"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
