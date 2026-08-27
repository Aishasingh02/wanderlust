import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { currentUser, wishlist, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleLogout = async (e) => {
    e.preventDefault();
    setProfileDropdownOpen(false);
    setIsOpen(false);
    await logout();
    navigate('/listings');
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const isAdmin = currentUser && currentUser.role === 'admin';
  const displayName = currentUser ? (currentUser.username || currentUser.email.split('@')[0]) : '';
  const initial = displayName ? displayName.charAt(0).toUpperCase() : 'U';

  return (
    <header className="custom-navbar">
      <div className="container d-flex align-items-center justify-content-between">
        {/* LEFT: Brand Logo & Main Nav Links */}
        <div className="d-flex align-items-center gap-3 gap-lg-4">
          <Link className="navbar-brand-custom" to="/">
            <i className="fa-solid fa-compass"></i>
            <span>Wanderlust</span>
          </Link>

          {/* Desktop Left-Center Nav Links */}
          <nav className="d-none d-md-flex align-items-center gap-1">
            <NavLink
              className={({ isActive }) =>
                `nav-link-custom ${isActive ? 'active' : ''}`
              }
              to="/"
              end
            >
              <i className="fa-solid fa-house me-1"></i> Home
            </NavLink>

            <NavLink
              className={({ isActive }) =>
                `nav-link-custom ${isActive ? 'active' : ''}`
              }
              to="/listings"
            >
              <i className="fa-solid fa-earth-americas me-1"></i> All listings
            </NavLink>

            {currentUser && !isAdmin && (
              <>
                <NavLink
                  className={({ isActive }) =>
                    `nav-link-custom ${isActive ? 'active' : ''}`
                  }
                  to="/wishlist"
                >
                  <i className="fa-solid fa-heart me-1 text-danger"></i> Wishlist
                  {wishlist.length > 0 && (
                    <span className="badge bg-danger ms-1" style={{ fontSize: '0.7rem' }}>
                      {wishlist.length}
                    </span>
                  )}
                </NavLink>

                <NavLink
                  className={({ isActive }) =>
                    `nav-link-custom ${isActive ? 'active' : ''}`
                  }
                  to="/my-bookings"
                >
                  <i className="fa-solid fa-suitcase-rolling me-1"></i> My Bookings
                </NavLink>
              </>
            )}

            {isAdmin && (
              <NavLink
                className={({ isActive }) =>
                  `nav-link-custom ${isActive ? 'active' : ''}`
                }
                to="/listings/new"
              >
                <i className="fa-solid fa-plus me-1"></i> Add listing
              </NavLink>
            )}
          </nav>
        </div>

        {/* RIGHT END: User Profile Widget or Auth Buttons */}
        <div className="d-none d-md-flex align-items-center gap-3">
          {!currentUser ? (
            <div className="d-flex align-items-center gap-2">
              <Link className="nav-btn-outline" to="/login">
                Login
              </Link>
              <Link className="nav-btn-primary" to="/register">
                Register
              </Link>
            </div>
          ) : (
            <div className="position-relative" ref={dropdownRef}>
              {/* User Profile Pill at far right */}
              <button
                type="button"
                className="user-profile-pill d-flex align-items-center gap-2 border rounded-pill bg-white shadow-sm px-2 py-1"
                style={{ cursor: 'pointer' }}
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                aria-expanded={profileDropdownOpen}
              >
                <div
                  className="user-avatar-circle d-flex align-items-center justify-content-center rounded-circle text-white fw-bold"
                  style={{
                    width: '34px',
                    height: '34px',
                    background: 'linear-gradient(135deg, #fe424d 0%, #ff6b75 100%)',
                    fontSize: '0.95rem'
                  }}
                >
                  {initial}
                </div>
                <div className="d-flex flex-column text-start me-1">
                  <span
                    className="fw-bold text-dark lh-1"
                    style={{ fontSize: '0.85rem', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                  >
                    {displayName}
                  </span>
                  <span className="text-muted lh-1 mt-1" style={{ fontSize: '0.72rem' }}>
                    {isAdmin ? (
                      <span className="badge bg-danger text-white px-1 py-0" style={{ fontSize: '0.65rem' }}>ADMIN</span>
                    ) : (
                      'Traveller'
                    )}
                  </span>
                </div>
                <i
                  className={`fa-solid ${profileDropdownOpen ? 'fa-chevron-up' : 'fa-chevron-down'} text-muted ms-1`}
                  style={{ fontSize: '0.75rem' }}
                ></i>
              </button>

              {/* Profile Dropdown Menu */}
              {profileDropdownOpen && (
                <div
                  className="position-absolute end-0 mt-2 bg-white rounded-4 shadow-lg border p-2"
                  style={{ minWidth: '220px', zIndex: 1050, animation: 'fadeIn 0.2s ease-out' }}
                >
                  <div className="px-3 py-2 border-bottom mb-1">
                    <span className="d-block fw-bold text-dark small">{currentUser.username || displayName}</span>
                    <span className="d-block text-muted text-truncate" style={{ fontSize: '0.75rem' }}>{currentUser.email}</span>
                    {isAdmin && <span className="badge bg-danger mt-1">ADMINISTRATOR</span>}
                  </div>

                  {!isAdmin && (
                    <>
                      <Link
                        to="/my-bookings"
                        className="dropdown-item-custom d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-dark text-decoration-none"
                        onClick={() => setProfileDropdownOpen(false)}
                      >
                        <i className="fa-solid fa-suitcase-rolling text-danger" style={{ width: '18px' }}></i>
                        <span className="small fw-semibold">My Bookings</span>
                      </Link>
                      <Link
                        to="/wishlist"
                        className="dropdown-item-custom d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-dark text-decoration-none"
                        onClick={() => setProfileDropdownOpen(false)}
                      >
                        <i className="fa-solid fa-heart text-danger" style={{ width: '18px' }}></i>
                        <span className="small fw-semibold">My Wishlist ({wishlist.length})</span>
                      </Link>
                    </>
                  )}

                  {isAdmin && (
                    <Link
                      to="/listings/new"
                      className="dropdown-item-custom d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-dark text-decoration-none"
                      onClick={() => setProfileDropdownOpen(false)}
                    >
                      <i className="fa-solid fa-plus text-danger" style={{ width: '18px' }}></i>
                      <span className="small fw-semibold">Add New Listing</span>
                    </Link>
                  )}

                  <div className="border-top my-1"></div>

                  <button
                    type="button"
                    className="dropdown-item-custom d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-danger border-0 bg-transparent w-100 text-start"
                    onClick={handleLogout}
                  >
                    <i className="fa-solid fa-arrow-right-from-bracket" style={{ width: '18px' }}></i>
                    <span className="small fw-bold">Log Out</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile Hamburger Toggle Button */}
        <button
          className="btn d-md-none border-0 text-dark p-1"
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle navigation"
        >
          <i className={`fa-solid ${isOpen ? 'fa-xmark' : 'fa-bars'} fs-4`}></i>
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {isOpen && (
        <div className="d-md-none border-top mt-2 pt-2 px-3 pb-3 bg-white">
          <NavLink
            className={({ isActive }) =>
              `nav-link-custom mb-1 w-100 ${isActive ? 'active' : ''}`
            }
            to="/"
            end
            onClick={() => setIsOpen(false)}
          >
            <i className="fa-solid fa-house me-2"></i> Home
          </NavLink>

          <NavLink
            className={({ isActive }) =>
              `nav-link-custom mb-1 w-100 ${isActive ? 'active' : ''}`
            }
            to="/listings"
            onClick={() => setIsOpen(false)}
          >
            <i className="fa-solid fa-earth-americas me-2"></i> All listings
          </NavLink>

          {currentUser && !isAdmin && (
            <>
              <NavLink
                className={({ isActive }) =>
                  `nav-link-custom mb-1 w-100 ${isActive ? 'active' : ''}`
                }
                to="/wishlist"
                onClick={() => setIsOpen(false)}
              >
                <i className="fa-solid fa-heart me-2 text-danger"></i> Wishlist
                {wishlist.length > 0 && (
                  <span className="badge bg-danger ms-2">{wishlist.length}</span>
                )}
              </NavLink>

              <NavLink
                className={({ isActive }) =>
                  `nav-link-custom mb-1 w-100 ${isActive ? 'active' : ''}`
                }
                to="/my-bookings"
                onClick={() => setIsOpen(false)}
              >
                <i className="fa-solid fa-suitcase-rolling me-2"></i> My Bookings
              </NavLink>
            </>
          )}

          {isAdmin && (
            <NavLink
              className={({ isActive }) =>
                `nav-link-custom mb-1 w-100 ${isActive ? 'active' : ''}`
              }
              to="/listings/new"
              onClick={() => setIsOpen(false)}
            >
              <i className="fa-solid fa-plus me-2"></i> Add listing
            </NavLink>
          )}

          {/* Mobile Auth / Profile Section */}
          <div className="border-top pt-3 mt-2">
            {!currentUser ? (
              <div className="d-flex flex-column gap-2">
                <Link
                  className="nav-btn-outline text-center w-100"
                  to="/login"
                  onClick={() => setIsOpen(false)}
                >
                  Login
                </Link>
                <Link
                  className="nav-btn-primary text-center w-100"
                  to="/register"
                  onClick={() => setIsOpen(false)}
                >
                  Register
                </Link>
              </div>
            ) : (
              <div>
                <div className="d-flex align-items-center gap-2 mb-3 p-2 bg-light rounded-3">
                  <div
                    className="user-avatar-circle d-flex align-items-center justify-content-center rounded-circle text-white fw-bold"
                    style={{ width: '36px', height: '36px', background: 'var(--primary)' }}
                  >
                    {initial}
                  </div>
                  <div>
                    <span className="d-block fw-bold small text-dark">{displayName}</span>
                    <span className="d-block text-muted" style={{ fontSize: '0.72rem' }}>{currentUser.email}</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-outline-danger w-100 rounded-pill"
                  onClick={(e) => {
                    setIsOpen(false);
                    handleLogout(e);
                  }}
                >
                  <i className="fa-solid fa-arrow-right-from-bracket me-2"></i> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
