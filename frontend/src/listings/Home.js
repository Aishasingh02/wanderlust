import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="home-page-container">
      <div className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">
            <i className="fa-solid fa-compass"></i> Discover Extraordinary Places
          </div>
          <h1 className="hero-title">
            Welcome travellers to the <span style={{ color: '#fe424d' }}>WANDERLUST</span>
          </h1>
          <p className="hero-subtitle">
            <b>Feel like HOME</b> wherever your journey takes you across the world.
          </p>
          <div>
            <Link to="/listings" className="hero-cta-btn">
              <span>Explore All Listings</span>
              <i className="fa-solid fa-arrow-right"></i>
            </Link>
          </div>
        </div>
      </div>

      <div className="feature-highlights">
        <div className="feature-card">
          <div className="feature-icon-wrapper">
            <i className="fa-solid fa-house-chimney"></i>
          </div>
          <h4>Unique Accommodations</h4>
          <p>Handpicked stays from coastal villas to mountain cabins tailored for travellers.</p>
        </div>

        <div className="feature-card">
          <div className="feature-icon-wrapper">
            <i className="fa-solid fa-shield-halved"></i>
          </div>
          <h4>Verified Quality</h4>
          <p>Read real community reviews and ratings before planning your next destination.</p>
        </div>

        <div className="feature-card">
          <div className="feature-icon-wrapper">
            <i className="fa-solid fa-earth-americas"></i>
          </div>
          <h4>Global Destinations</h4>
          <p>Explore stays across popular cities, serene beaches, and historic landscapes.</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
