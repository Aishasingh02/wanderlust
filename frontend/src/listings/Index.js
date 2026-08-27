import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { api, useAuth } from '../context/AuthContext';

const Index = () => {
  const { currentUser, wishlist, toggleWishlist } = useAuth();
  const [allListings, setAllListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('All');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState('All');
  const [selectedAmenity, setSelectedAmenity] = useState('All');
  const [showFilters, setShowFilters] = useState(false);

  const isAdmin = currentUser && currentUser.role === 'admin';

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const response = await api.get('/listings');
        setAllListings(response.data || []);
      } catch (err) {
        console.error('Error fetching listings:', err);
        setError('Failed to load listings');
      } finally {
        setLoading(false);
      }
    };
    fetchListings();
  }, []);

  // Compute unique countries
  const countries = useMemo(() => {
    const set = new Set();
    allListings.forEach((l) => {
      if (l.country) set.add(l.country.trim());
    });
    return ['All', ...Array.from(set)];
  }, [allListings]);

  // Compute average rating for listing
  const getAverageRating = (listing) => {
    if (!listing.reviews || listing.reviews.length === 0) return 0;
    const sum = listing.reviews.reduce((acc, rev) => acc + (rev.rating || 0), 0);
    return sum / listing.reviews.length;
  };

  // Filtered listings
  const filteredListings = useMemo(() => {
    return allListings.filter((listing) => {
      // 1. Search term match (title, location, country)
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const titleMatch = listing.title?.toLowerCase().includes(q);
        const locMatch = listing.location?.toLowerCase().includes(q);
        const countryMatch = listing.country?.toLowerCase().includes(q);
        if (!titleMatch && !locMatch && !countryMatch) return false;
      }

      // 2. Country filter
      if (selectedCountry !== 'All') {
        if (listing.country?.toLowerCase() !== selectedCountry.toLowerCase()) {
          return false;
        }
      }

      // 3. Max price filter
      if (maxPrice && !isNaN(Number(maxPrice))) {
        if ((listing.price || 0) > Number(maxPrice)) {
          return false;
        }
      }

      // 4. Min rating filter
      if (minRating !== 'All') {
        const avg = getAverageRating(listing);
        if (avg < Number(minRating)) {
          return false;
        }
      }

      // 5. Amenity filter
      if (selectedAmenity !== 'All') {
        if (!listing.amenities || !listing.amenities.includes(selectedAmenity)) {
          return false;
        }
      }

      return true;
    });
  }, [allListings, searchTerm, selectedCountry, maxPrice, minRating, selectedAmenity]);

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedCountry('All');
    setMaxPrice('');
    setMinRating('All');
    setSelectedAmenity('All');
  };

  if (loading) {
    return (
      <div className="text-center my-5 py-5">
        <div className="spinner-border" style={{ color: 'var(--primary)', width: '3rem', height: '3rem' }} role="status">
          <span className="visually-hidden">Loading listings...</span>
        </div>
        <p className="mt-3 text-muted fw-semibold">Discovering places...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger col-md-6 offset-md-3 mt-5" role="alert">
        <i className="fa-solid fa-circle-exclamation me-2"></i>
        {error}
      </div>
    );
  }

  return (
    <div className="listings-page-container">
      {/* Header with Title & Action */}
      <div className="page-header-container">
        <div>
          <h2 className="page-header-title">
            <i className="fa-solid fa-compass" style={{ color: 'var(--primary)', fontSize: '1.6rem' }}></i>
            Explore All Listings
          </h2>
          <p className="text-muted mb-0 mt-1">Discover handcrafted stays, villas, and experiences</p>
        </div>
        <div className="d-flex align-items-center gap-3">
          <span className="listings-count-badge">
            {filteredListings.length} {filteredListings.length === 1 ? 'place' : 'places'} found
          </span>
          {isAdmin && (
            <Link to="/listings/new" className="btn-wanderlust-primary d-none d-sm-inline-flex">
              <i className="fa-solid fa-plus"></i> Add Listing
            </Link>
          )}
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-3 p-md-4 rounded-4 shadow-sm border mb-4">
        {/* Search Row */}
        <div className="row g-2 align-items-center">
          <div className="col-12 col-md-8">
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0 text-muted">
                <i className="fa-solid fa-magnifying-glass"></i>
              </span>
              <input
                type="text"
                className="form-control border-start-0 py-2"
                placeholder="Search by title, city, or country (e.g. Goa, Villa, India)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  className="btn btn-outline-secondary border-start-0"
                  type="button"
                  onClick={() => setSearchTerm('')}
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              )}
            </div>
          </div>

          <div className="col-6 col-md-2">
            <button
              type="button"
              className={`btn w-100 py-2 d-flex align-items-center justify-content-center gap-2 ${
                showFilters || selectedCountry !== 'All' || maxPrice || minRating !== 'All' || selectedAmenity !== 'All'
                  ? 'btn-dark'
                  : 'btn-outline-secondary'
              }`}
              onClick={() => setShowFilters(!showFilters)}
            >
              <i className="fa-solid fa-sliders"></i>
              <span>Filters</span>
            </button>
          </div>

          <div className="col-6 col-md-2">
            <button
              type="button"
              className="btn btn-outline-danger w-100 py-2"
              onClick={handleClearFilters}
            >
              Clear
            </button>
          </div>
        </div>

        {/* Expandable Filters Section */}
        {showFilters && (
          <div className="row g-3 mt-3 pt-3 border-top">
            {/* Country */}
            <div className="col-6 col-md-3">
              <label className="form-label-custom small mb-1">Country</label>
              <select
                className="form-select form-select-sm"
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
              >
                {countries.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Max Price */}
            <div className="col-6 col-md-3">
              <label className="form-label-custom small mb-1">Max Price (&#8377;)</label>
              <input
                type="number"
                min="0"
                placeholder="e.g. 5000"
                className="form-control form-control-sm"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>

            {/* Min Rating */}
            <div className="col-6 col-md-3">
              <label className="form-label-custom small mb-1">Minimum Rating</label>
              <select
                className="form-select form-select-sm"
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
              >
                <option value="All">Any Rating</option>
                <option value="4">⭐ 4+ Stars</option>
                <option value="3">⭐ 3+ Stars</option>
                <option value="2">⭐ 2+ Stars</option>
              </select>
            </div>

            {/* Amenity */}
            <div className="col-6 col-md-3">
              <label className="form-label-custom small mb-1">Amenity</label>
              <select
                className="form-select form-select-sm"
                value={selectedAmenity}
                onChange={(e) => setSelectedAmenity(e.target.value)}
              >
                <option value="All">All Amenities</option>
                <option value="WiFi">WiFi</option>
                <option value="AC">AC</option>
                <option value="Parking">Parking</option>
                <option value="Pool">Pool</option>
                <option value="Kitchen">Kitchen</option>
                <option value="TV">TV</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Grid of Listings */}
      {filteredListings.length === 0 ? (
        <div className="text-center py-5 my-4 bg-white border rounded-4 shadow-sm p-4">
          <i className="fa-solid fa-hotel fs-1 text-muted mb-3"></i>
          <h4>No listings match your search</h4>
          <p className="text-muted">Try clearing filters or searching for another location.</p>
          <button className="btn-wanderlust-primary mt-2" onClick={handleClearFilters}>
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="row g-4 row-cols-lg-3 row-cols-md-2 row-cols-1">
          {filteredListings.map((listing) => {
            const listId = listing._id || listing.id;
            const isFav = wishlist.includes(listId);
            const avgRating = getAverageRating(listing);

            const imageUrl =
              listing.image?.url ||
              (typeof listing.image === 'string' ? listing.image : '') ||
              'https://images.unsplash.com/photo-1625505826533-5c80aca7d157?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=60';

            return (
              <div className="col" key={listId}>
                <div className="listing-card-modern position-relative">
                  {/* Heart Wishlist Button */}
                  <button
                    type="button"
                    className="btn position-absolute top-0 end-0 m-2 rounded-circle p-2 shadow-sm border-0 d-flex align-items-center justify-content-center"
                    style={{
                      background: 'rgba(255, 255, 255, 0.9)',
                      zIndex: 10,
                      width: '36px',
                      height: '36px'
                    }}
                    title={isFav ? 'Remove from Wishlist' : 'Add to Wishlist'}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleWishlist(listId);
                    }}
                  >
                    <i
                      className={`${isFav ? 'fa-solid fa-heart text-danger' : 'fa-regular fa-heart text-dark'} fs-6`}
                    ></i>
                  </button>

                  <Link
                    to={`/listings/${listId}`}
                    style={{ textDecoration: 'none', color: 'inherit' }}
                  >
                    <div className="listing-image-wrapper">
                      <img
                        src={imageUrl}
                        alt={listing.title}
                        loading="lazy"
                      />
                    </div>
                    <div className="listing-card-body">
                      <div className="d-flex justify-content-between align-items-baseline mb-1">
                        <h3 className="listing-title mb-0" title={listing.title}>
                          {listing.title}
                        </h3>
                        {avgRating > 0 && (
                          <span className="small fw-bold text-dark d-flex align-items-center gap-1">
                            <i className="fa-solid fa-star text-warning" style={{ fontSize: '0.8rem' }}></i>
                            {avgRating.toFixed(1)}
                          </span>
                        )}
                      </div>

                      <div className="listing-location">
                        <i className="fa-solid fa-location-dot text-danger"></i>
                        <span>
                          {listing.location ? `${listing.location}, ` : ''}
                          {listing.country || ''}
                        </span>
                      </div>

                      {/* Amenities Pills preview */}
                      {listing.amenities && listing.amenities.length > 0 && (
                        <div className="d-flex flex-wrap gap-1 mb-2">
                          {listing.amenities.slice(0, 3).map((a) => (
                            <span key={a} className="badge bg-light text-secondary border" style={{ fontSize: '0.7rem' }}>
                              {a}
                            </span>
                          ))}
                          {listing.amenities.length > 3 && (
                            <span className="badge bg-light text-secondary border" style={{ fontSize: '0.7rem' }}>
                              +{listing.amenities.length - 3}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="listing-price-container">
                        <span className="listing-price">
                          &#8377; {listing.price ? Number(listing.price).toLocaleString('en-IN') : '0'}
                        </span>
                        <span className="listing-price-unit">/ night</span>
                      </div>
                    </div>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Index;
