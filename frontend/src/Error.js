import React from 'react';
import { useRouteError, Link } from 'react-router-dom';

const Error = ({ message }) => {
  const routeError = useRouteError();
  const displayMessage = message || routeError?.statusText || routeError?.message || 'Page not found';

  return (
    <div className="text-center my-5 py-5">
      <div className="form-card mx-auto" style={{ maxWidth: '520px' }}>
        <div className="form-card-icon text-danger">
          <i className="fa-solid fa-map-location-dot"></i>
        </div>
        <h2 className="fw-bold mb-2">Oops! Lost in Wanderlust?</h2>
        <p className="text-muted mb-4">{displayMessage}</p>
        <Link to="/listings" className="btn-wanderlust-primary">
          <i className="fa-solid fa-house me-1"></i> Return to All Listings
        </Link>
      </div>
    </div>
  );
};

export default Error;
