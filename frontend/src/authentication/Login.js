import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect back to referring page or default to /listings
  const from = location.state?.from || '/listings';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) {
      navigate(from, { replace: true });
    }
  };

  return (
    <div className="auth-page-container">
      <div className="form-card">
        <div className="form-card-header">
          <div className="form-card-icon">
            <i className="fa-solid fa-compass"></i>
          </div>
          <h2 className="form-card-title">Welcome Back</h2>
          <p className="form-card-subtitle">Log in to your Wanderlust account</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="email" className="form-label-custom">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="name@example.com"
              className="form-control-custom"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="mb-4">
            <label htmlFor="password" className="form-label-custom">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="Enter your password"
              className="form-control-custom"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-wanderlust-primary w-100 py-3 mb-3" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                Logging in...
              </>
            ) : (
              'Log In'
            )}
          </button>

          <div className="text-center pt-2 border-top">
            <span className="text-muted small">Don't have an account? </span>
            <Link to="/register" className="text-danger fw-bold small text-decoration-none">
              Register here
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
