import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { api, useAuth } from '../context/AuthContext';

const AMENITY_ICONS = {
  WiFi: 'fa-wifi',
  AC: 'fa-snowflake',
  Parking: 'fa-square-parking',
  Pool: 'fa-person-swimming',
  Kitchen: 'fa-kitchen-set',
  TV: 'fa-tv'
};

// Helper for local YYYY-MM-DD
const formatDateStr = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const Show = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, wishlist, toggleWishlist, setFlash } = useAuth();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Set default dates: checkIn tomorrow, checkOut +3 days
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const checkoutDefault = new Date(today);
  checkoutDefault.setDate(checkoutDefault.getDate() + 3);

  const [bookingData, setBookingData] = useState({
    checkIn: formatDateStr(tomorrow),
    checkOut: formatDateStr(checkoutDefault),
    guests: 1
  });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState(null);

  // Review Form state
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [reviewValidated, setReviewValidated] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);

  const isAdmin = currentUser && currentUser.role === 'admin';
  const isFav = wishlist.includes(id);

  const fetchListing = useCallback(async () => {
    try {
      const response = await api.get(`/listings/${id}`);
      setListing(response.data);
    } catch (err) {
      console.error('Error fetching listing:', err);
      setError('Listing not found');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchListing();
  }, [fetchListing]);

  // Admin delete listing
  const handleDeleteListing = async (e) => {
    e.preventDefault();
    if (window.confirm('Are you sure you want to delete this listing?')) {
      try {
        const response = await api.delete(`/listings/${id}`);
        setFlash({ success: response.data.message || 'listing deleted successfully!', error: null });
        navigate('/listings');
      } catch (err) {
        setFlash({ success: null, error: err.response?.data?.error || 'Failed to delete listing' });
      }
    }
  };

  // Booking submit handler
  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setBookingError(null);

    // If not logged in, prompt and redirect to login
    if (!currentUser) {
      setFlash({ success: null, error: 'Please log in to complete your reservation.' });
      navigate('/login', { state: { from: location.pathname } });
      return;
    }

    if (!bookingData.checkIn || !bookingData.checkOut) {
      setBookingError('Please select valid check-in and check-out dates.');
      return;
    }

    const checkInDate = new Date(bookingData.checkIn);
    const checkOutDate = new Date(bookingData.checkOut);

    if (checkOutDate <= checkInDate) {
      setBookingError('Check-out date must be after check-in date.');
      return;
    }

    setBookingLoading(true);
    try {
      const response = await api.post(`/listings/${id}/book`, {
        checkIn: bookingData.checkIn,
        checkOut: bookingData.checkOut,
        guests: Number(bookingData.guests) || 1
      });
      setFlash({ success: response.data.message || 'Reservation confirmed successfully!', error: null });
      navigate('/my-bookings');
    } catch (err) {
      console.error('Booking error:', err);
      const errorMsg = err.response?.data?.error || err.response?.data?.message || err.message || 'Failed to book accommodation';
      setBookingError(errorMsg);
    } finally {
      setBookingLoading(false);
    }
  };

  // Calculate nights and estimated total
  const calculateTotal = () => {
    if (!bookingData.checkIn || !bookingData.checkOut || !listing?.price) return { nights: 0, total: 0 };
    const checkIn = new Date(bookingData.checkIn);
    const checkOut = new Date(bookingData.checkOut);
    if (checkOut <= checkIn) return { nights: 0, total: 0 };
    const diffTime = Math.abs(checkOut - checkIn);
    const nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return { nights, total: nights * (listing.price || 0) };
  };

  // Review handlers
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewValidated(true);

    if (!review.comment.trim()) {
      return;
    }

    setSubmittingReview(true);
    try {
      const response = await api.post(`/listings/${id}/reviews`, { review });
      setFlash({ success: response.data.message || 'New review added successfully!', error: null });
      setReview({ rating: 5, comment: '' });
      setReviewValidated(false);
      fetchListing();
    } catch (err) {
      setFlash({ success: null, error: err.response?.data?.error || 'Failed to add review' });
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      const response = await api.delete(`/listings/${id}/reviews/${reviewId}`);
      setFlash({ success: response.data.message || 'review deleted', error: null });
      fetchListing();
    } catch (err) {
      setFlash({ success: null, error: err.response?.data?.error || 'Failed to delete review' });
    }
  };

  if (loading) {
    return (
      <div className="text-center my-5 py-5">
        <div className="spinner-border" style={{ color: 'var(--primary)', width: '3rem', height: '3rem' }} role="status">
          <span className="visually-hidden">Loading details...</span>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="alert alert-danger col-md-6 offset-md-3 my-5 p-4 rounded-4 shadow-sm" role="alert">
        <h4><i className="fa-solid fa-triangle-exclamation me-2"></i> Error</h4>
        <p>{error || 'Listing not found'}</p>
        <Link to="/listings" className="btn-wanderlust-dark mt-2">
          Back to all listings
        </Link>
      </div>
    );
  }

  const imageUrl =
    listing.image?.url ||
    (typeof listing.image === 'string' ? listing.image : '') ||
    'https://images.unsplash.com/photo-1625505826533-5c80aca7d157?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=60';

  const { nights, total } = calculateTotal();
  const todayStr = formatDateStr(new Date());

  return (
    <div className="show-page-container">
      {/* Top Bar: Back & Wishlist Toggle */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <Link to="/listings" className="text-decoration-none text-muted fw-semibold small d-inline-flex align-items-center gap-1">
          <i className="fa-solid fa-arrow-left"></i> Back to listings
        </Link>
        {!isAdmin && (
          <button
            type="button"
            className={`btn btn-sm rounded-pill px-3 d-inline-flex align-items-center gap-2 ${
              isFav ? 'btn-outline-danger' : 'btn-outline-secondary'
            }`}
            onClick={() => toggleWishlist(id)}
          >
            <i className={`${isFav ? 'fa-solid fa-heart text-danger' : 'fa-regular fa-heart'}`}></i>
            <span>{isFav ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
          </button>
        )}
      </div>

      {/* Header */}
      <div className="show-header">
        <h1 className="show-title">{listing.title}</h1>
        <div className="show-location-bar">
          <i className="fa-solid fa-location-dot text-danger"></i>
          <span>{listing.location}, {listing.country}</span>
        </div>
      </div>

      {/* Showcase Image */}
      <div className="show-image-container">
        <img src={imageUrl} alt={listing.title} />
      </div>

      {/* Content Columns */}
      <div className="row g-4">
        {/* Left: About & Amenities */}
        <div className={isAdmin ? 'col-12' : 'col-lg-7'}>
          <div className="show-details-card mb-4">
            <h4 className="fw-bold mb-3">About this place</h4>
            <p className="show-description-text">{listing.description}</p>

            <div className="show-info-grid">
              <div className="show-info-item">
                <span className="show-info-label">Price</span>
                <span className="show-info-val text-danger">
                  &#8377; {listing.price ? Number(listing.price).toLocaleString('en-IN') : '0'} <small className="text-muted fs-6 fw-normal">/ night</small>
                </span>
              </div>

              <div className="show-info-item">
                <span className="show-info-label">Location</span>
                <span className="show-info-val">{listing.location}</span>
              </div>

              <div className="show-info-item">
                <span className="show-info-label">Country</span>
                <span className="show-info-val">{listing.country}</span>
              </div>
            </div>

            {/* Amenities Section */}
            {listing.amenities && listing.amenities.length > 0 && (
              <div className="mt-4 pt-3 border-top">
                <h5 className="fw-bold mb-3">What this place offers</h5>
                <div className="row g-2 row-cols-2">
                  {listing.amenities.map((amenity) => (
                    <div className="col" key={amenity}>
                      <div className="d-flex align-items-center gap-2 p-2 rounded-2 bg-light border">
                        <i className={`fa-solid ${AMENITY_ICONS[amenity] || 'fa-check'} text-danger`}></i>
                        <span className="small fw-semibold">{amenity}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Admin only action buttons */}
            {isAdmin && (
              <div className="show-actions-bar mt-4 pt-3 border-top">
                <Link to={`/listings/${id}/edit`} className="btn-wanderlust-primary">
                  <i className="fa-solid fa-pen-to-square"></i> Edit Listing
                </Link>
                <button type="button" onClick={handleDeleteListing} className="btn-wanderlust-danger">
                  <i className="fa-solid fa-trash"></i> Delete
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Booking Form (For Normal Users & Guests) */}
        {!isAdmin && (
          <div className="col-lg-5">
            <div className="form-card sticky-top" style={{ top: '90px' }}>
              <div className="d-flex align-items-baseline justify-content-between mb-3 pb-3 border-bottom">
                <div>
                  <span className="fs-3 fw-bold text-dark">&#8377; {listing.price ? Number(listing.price).toLocaleString('en-IN') : '0'}</span>
                  <span className="text-muted small"> / night</span>
                </div>
                <div className="text-muted small">
                  <i className="fa-solid fa-shield-halved text-success me-1"></i> Best Price Guarantee
                </div>
              </div>

              {bookingError && (
                <div className="alert alert-danger p-2 small mb-3" role="alert">
                  <i className="fa-solid fa-triangle-exclamation me-1"></i>
                  {bookingError}
                </div>
              )}

              <h5 className="fw-bold mb-3">Reserve your stay</h5>

              <form onSubmit={handleBookingSubmit}>
                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <label htmlFor="checkIn" className="form-label-custom small mb-1">
                      Check-in
                    </label>
                    <input
                      type="date"
                      id="checkIn"
                      className="form-control-custom"
                      required
                      min={todayStr}
                      value={bookingData.checkIn}
                      onChange={(e) => setBookingData({ ...bookingData, checkIn: e.target.value })}
                    />
                  </div>

                  <div className="col-6">
                    <label htmlFor="checkOut" className="form-label-custom small mb-1">
                      Check-out
                    </label>
                    <input
                      type="date"
                      id="checkOut"
                      className="form-control-custom"
                      required
                      min={bookingData.checkIn || todayStr}
                      value={bookingData.checkOut}
                      onChange={(e) => setBookingData({ ...bookingData, checkOut: e.target.value })}
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label htmlFor="guests" className="form-label-custom small mb-1">
                    Guests
                  </label>
                  <select
                    id="guests"
                    className="form-control-custom"
                    value={bookingData.guests}
                    onChange={(e) => setBookingData({ ...bookingData, guests: e.target.value })}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                      <option key={num} value={num}>
                        {num} {num === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price Breakdown Calculation */}
                {nights > 0 ? (
                  <div className="bg-light p-3 rounded-3 mb-3 border">
                    <div className="d-flex justify-content-between text-muted small mb-1">
                      <span>&#8377; {listing.price ? Number(listing.price).toLocaleString('en-IN') : '0'} &times; {nights} {nights === 1 ? 'night' : 'nights'}</span>
                      <span>&#8377; {total.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="d-flex justify-content-between fw-bold text-dark pt-2 border-top">
                      <span>Total</span>
                      <span className="text-danger">&#8377; {total.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                ) : (
                  <div className="alert alert-warning p-2 small mb-3">
                    Please select a check-out date after check-in.
                  </div>
                )}

                <button
                  type="submit"
                  className="btn-wanderlust-primary w-100 py-3"
                  disabled={bookingLoading}
                >
                  {bookingLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Confirming Reservation...
                    </>
                  ) : currentUser ? (
                    'Reserve'
                  ) : (
                    'Login to Reserve'
                  )}
                </button>
              </form>

              <div className="text-center text-muted small mt-3">
                <i className="fa-solid fa-lock me-1"></i> Fast & instant reservation confirmation
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Reviews Section */}
      <div className="reviews-container">
        <h3 className="reviews-section-title">
          <i className="fa-solid fa-star text-warning"></i>
          Guest Reviews ({listing.reviews ? listing.reviews.length : 0})
        </h3>

        {/* Leave a Review Card */}
        <div className="review-form-card">
          <h5 className="fw-bold mb-3">Leave a Review</h5>
          <form
            onSubmit={handleReviewSubmit}
            noValidate
            className={`needs-validation ${reviewValidated ? 'was-validated' : ''}`}
          >
            <div className="mb-3">
              <label htmlFor="rating" className="form-label-custom">
                Rating: <span className="text-warning fw-bold ms-1">{review.rating} / 5</span>
              </label>
              <div className="d-flex align-items-center gap-3">
                <input
                  type="range"
                  min="1"
                  max="5"
                  id="rating"
                  name="review[rating]"
                  className="form-range flex-grow-1"
                  value={review.rating}
                  onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })}
                />
                <div className="review-stars-visual">
                  {[...Array(5)].map((_, i) => (
                    <i
                      key={i}
                      className={`fa-star ${i < review.rating ? 'fa-solid' : 'fa-regular'}`}
                    ></i>
                  ))}
                </div>
              </div>
            </div>

            <div className="mb-3">
              <label htmlFor="comment" className="form-label-custom">
                Comments
              </label>
              <textarea
                name="review[comment]"
                id="comment"
                cols="30"
                rows="4"
                className="form-control-custom"
                placeholder="Share your experience staying here..."
                required
                value={review.comment}
                onChange={(e) => setReview({ ...review, comment: e.target.value })}
              ></textarea>
              <div className="invalid-feedback">Please write a review comment before submitting.</div>
            </div>

            <button type="submit" className="btn-wanderlust-dark" disabled={submittingReview}>
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>

        {listing.reviews && listing.reviews.length > 0 ? (
          <div className="row g-3 row-cols-md-2 row-cols-1">
            {listing.reviews.map((rev) => (
              <div className="col" key={rev._id || rev.id}>
                <div className="review-card-item">
                  <div className="review-card-header">
                    <div className="reviewer-info">
                      <div className="reviewer-avatar">
                        <i className="fa-solid fa-user"></i>
                      </div>
                      <div>
                        <h6 className="reviewer-name">Guest Traveller</h6>
                        <div className="review-stars-visual fs-6">
                          {[...Array(5)].map((_, i) => (
                            <i
                              key={i}
                              className={`fa-star ${i < (rev.rating || 5) ? 'fa-solid' : 'fa-regular'}`}
                            ></i>
                          ))}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger border-0 rounded-circle p-2"
                      title="Delete review"
                      onClick={() => handleDeleteReview(rev._id || rev.id)}
                    >
                      <i className="fa-solid fa-trash-can"></i>
                    </button>
                  </div>
                  <p className="review-card-text">{rev.comment}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-4 bg-white border rounded-3 p-3">
            <p className="text-muted mb-0">No reviews yet. Be the first to leave a review!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Show;
