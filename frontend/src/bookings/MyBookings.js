import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { api, useAuth } from '../context/AuthContext';

const MyBookings = () => {
  const { setFlash } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchBookings = async () => {
    try {
      const response = await api.get('/my-bookings');
      setBookings(response.data.bookings || []);
    } catch (err) {
      console.error('Error fetching bookings:', err);
      setError('Failed to load your reservations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    if (window.confirm('Are you sure you want to cancel this reservation?')) {
      try {
        const response = await api.delete(`/bookings/${bookingId}`);
        setFlash({ success: response.data.message || 'Reservation cancelled successfully.', error: null });
        fetchBookings();
      } catch (err) {
        setFlash({ success: null, error: err.response?.data?.error || 'Failed to cancel reservation' });
      }
    }
  };

  // Separate upcoming and past trips
  const { upcomingTrips, pastTrips } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcoming = [];
    const past = [];

    bookings.forEach((b) => {
      const checkOutDate = new Date(b.checkOut);
      if (checkOutDate >= today) {
        upcoming.push(b);
      } else {
        past.push(b);
      }
    });

    return { upcomingTrips: upcoming, pastTrips: past };
  }, [bookings]);

  if (loading) {
    return (
      <div className="text-center my-5 py-5">
        <div className="spinner-border" style={{ color: 'var(--primary)', width: '3rem', height: '3rem' }} role="status">
          <span className="visually-hidden">Loading bookings...</span>
        </div>
        <p className="mt-3 text-muted fw-semibold">Loading your travel reservations...</p>
      </div>
    );
  }

  const renderTripCard = (b, isUpcoming) => {
    const listing = b.listing;
    const imageUrl =
      listing?.image?.url ||
      (typeof listing?.image === 'string' ? listing.image : '') ||
      'https://images.unsplash.com/photo-1625505826533-5c80aca7d157?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=60';

    const checkInFormatted = new Date(b.checkIn).toLocaleDateString('en-IN', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });

    const checkOutFormatted = new Date(b.checkOut).toLocaleDateString('en-IN', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });

    return (
      <div className="card border rounded-4 shadow-sm overflow-hidden p-3 p-md-4 bg-white mb-3" key={b._id}>
        <div className="row align-items-center g-3 g-md-4">
          <div className="col-12 col-md-3">
            <div style={{ height: '160px', borderRadius: '12px', overflow: 'hidden' }}>
              <img
                src={imageUrl}
                alt={listing?.title || 'Listing'}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          </div>

          <div className="col-12 col-md-6">
            <div className={`badge mb-2 px-2 py-1 ${
              isUpcoming
                ? 'bg-success-subtle text-success border border-success-subtle'
                : 'bg-secondary-subtle text-secondary border border-secondary-subtle'
            }`}>
              <i className={`fa-solid ${isUpcoming ? 'fa-calendar-check' : 'fa-clock-rotate-left'} me-1`}></i>
              {isUpcoming ? 'Upcoming Reservation' : 'Completed Stay'}
            </div>

            <h4 className="fw-bold mb-1">
              {listing ? (
                <Link to={`/listings/${listing._id}`} className="text-dark text-decoration-none">
                  {listing.title}
                </Link>
              ) : (
                'Listing not available'
              )}
            </h4>
            <p className="text-muted small mb-3">
              <i className="fa-solid fa-location-dot text-danger me-1"></i>
              {listing?.location ? `${listing.location}, ` : ''}{listing?.country || ''}
            </p>

            <div className="row g-2 text-dark small bg-light p-2 rounded-3 border">
              <div className="col-6">
                <span className="text-muted d-block" style={{ fontSize: '0.75rem' }}>CHECK-IN</span>
                <strong>{checkInFormatted}</strong>
              </div>
              <div className="col-6">
                <span className="text-muted d-block" style={{ fontSize: '0.75rem' }}>CHECK-OUT</span>
                <strong>{checkOutFormatted}</strong>
              </div>
            </div>
          </div>

          <div className="col-12 col-md-3 text-md-end d-flex flex-column justify-content-between h-100">
            <div className="mb-3">
              <span className="text-muted small d-block">Total Paid</span>
              <span className="fs-4 fw-bold text-dark">&#8377; {b.totalPrice ? Number(b.totalPrice).toLocaleString('en-IN') : '0'}</span>
              <span className="text-muted small d-block">{b.guests} {b.guests === 1 ? 'Guest' : 'Guests'}</span>
            </div>

            <div className="d-flex flex-column gap-2">
              {listing && (
                <Link to={`/listings/${listing._id}`} className="btn btn-sm btn-dark rounded-pill">
                  View Listing
                </Link>
              )}
              {isUpcoming && (
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm rounded-pill"
                  onClick={() => handleCancelBooking(b._id)}
                >
                  <i className="fa-solid fa-ban me-1"></i> Cancel Reservation
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="my-trips-container py-4">
      <div className="page-header-container mb-4">
        <div>
          <h2 className="page-header-title">
            <i className="fa-solid fa-suitcase-rolling" style={{ color: 'var(--primary)', fontSize: '1.6rem' }}></i>
            My Bookings
          </h2>
          <p className="text-muted mb-0 mt-1">Manage your upcoming journeys and view past travels</p>
        </div>
        <span className="listings-count-badge">
          {bookings.length} {bookings.length === 1 ? 'booking total' : 'bookings total'}
        </span>
      </div>

      {error && (
        <div className="alert alert-danger p-3 rounded-3" role="alert">
          <i className="fa-solid fa-circle-exclamation me-2"></i>
          {error}
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="text-center py-5 my-4 bg-white border rounded-4 shadow-sm p-4">
          <i className="fa-solid fa-plane-departure fs-1 text-muted mb-3"></i>
          <h4>No bookings yet</h4>
          <p className="text-muted">Discover breathtaking stays and start planning your next getaway.</p>
          <Link to="/listings" className="btn-wanderlust-primary mt-2">
            Explore Places to Stay
          </Link>
        </div>
      ) : (
        <>
          {/* Upcoming Trips */}
          <div className="mb-5">
            <h4 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <i className="fa-solid fa-calendar-check text-success"></i>
              Upcoming Bookings ({upcomingTrips.length})
            </h4>
            {upcomingTrips.length === 0 ? (
              <div className="bg-white border rounded-3 p-4 text-center text-muted">
                No upcoming bookings. Ready to plan your next escape?
              </div>
            ) : (
              upcomingTrips.map((b) => renderTripCard(b, true))
            )}
          </div>

          {/* Past Trips */}
          {pastTrips.length > 0 && (
            <div className="mb-4">
              <h4 className="fw-bold mb-3 d-flex align-items-center gap-2 text-muted">
                <i className="fa-solid fa-clock-rotate-left"></i>
                Past Bookings ({pastTrips.length})
              </h4>
              {pastTrips.map((b) => renderTripCard(b, false))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MyBookings;
