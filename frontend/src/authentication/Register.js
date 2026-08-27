import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validated, setValidated] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidated(true);

    if (!email.trim() || !password.trim()) {
      return;
    }

    setLoading(true);
    const result = await register(email, password, email);
    setLoading(false);
    if (result.success) {
      navigate('/listings');
    }
  };

  return (
    <div className="auth-page-container">
      <div className="form-card">
        <div className="form-card-header">
          <div className="form-card-icon">
            <i className="fa-solid fa-compass"></i>
          </div>
          <h2 className="form-card-title">Join Wanderlust</h2>
          <p className="form-card-subtitle">Create an account to book and review amazing stays</p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className={`needs-validation ${validated ? 'was-validated' : ''}`}
        >
          <div className="mb-3">
            <label htmlFor="email" className="form-label-custom">
              Email Address <span className="text-danger">*</span>
            </label>
            <input
              name="email"
              id="email"
              placeholder="name@example.com"
              type="email"
              className="form-control-custom"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <div className="invalid-feedback">Please enter a valid email address.</div>
          </div>

          <div className="mb-4">
            <label htmlFor="password" className="form-label-custom">
              Password <span className="text-danger">*</span>
            </label>
            <input
              name="password"
              id="password"
              placeholder="Create a secure password"
              type="password"
              className="form-control-custom"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <div className="invalid-feedback">Please create a password.</div>
          </div>

          <button className="btn-wanderlust-primary w-100 py-3 mb-3" type="submit" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                Creating account...
              </>
            ) : (
              'Create Account'
            )}
          </button>

          <div className="text-center pt-2 border-top">
            <span className="text-muted small">Already have an account? </span>
            <Link to="/login" className="text-danger fw-bold small text-decoration-none">
              Login here
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
