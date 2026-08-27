import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api, useAuth } from '../context/AuthContext';

const AVAILABLE_AMENITIES = ['WiFi', 'AC', 'Parking', 'Pool', 'Kitchen', 'TV'];

const Update = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { setFlash } = useAuth();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image: '',
    price: '',
    country: '',
    location: '',
    amenities: []
  });

  const [loading, setLoading] = useState(true);
  const [validated, setValidated] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const response = await api.get(`/listings/${id}`);
        const data = response.data;
        setFormData({
          title: data.title || '',
          description: data.description || '',
          image: data.image?.url || (typeof data.image === 'string' ? data.image : ''),
          price: data.price || '',
          country: data.country || '',
          location: data.location || '',
          amenities: data.amenities || []
        });
      } catch (err) {
        console.error('Error loading listing:', err);
        setError('No listing found');
      } finally {
        setLoading(false);
      }
    };
    fetchListing();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAmenityToggle = (amenity) => {
    setFormData((prev) => {
      const exists = prev.amenities.includes(amenity);
      return {
        ...prev,
        amenities: exists
          ? prev.amenities.filter((a) => a !== amenity)
          : [...prev.amenities, amenity]
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidated(true);

    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.image.trim() ||
      !formData.price ||
      !formData.country.trim() ||
      !formData.location.trim()
    ) {
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        listing: {
          title: formData.title,
          description: formData.description,
          image: formData.image,
          price: Number(formData.price),
          country: formData.country,
          location: formData.location,
          amenities: formData.amenities
        }
      };

      const response = await api.put(`/listings/${id}`, payload);
      setFlash({ success: response.data.message || 'Listing updated successfully!', error: null });
      navigate(`/listings/${id}`);
    } catch (err) {
      console.error('Error updating listing:', err);
      const errorMsg = err.response?.data?.error || 'Failed to update listing';
      setFlash({ success: null, error: errorMsg });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center my-5 py-5">
        <div className="spinner-border" style={{ color: 'var(--primary)', width: '3rem', height: '3rem' }} role="status">
          <span className="visually-hidden">Loading listing...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger col-md-6 offset-md-3 my-5 p-4 rounded-4 shadow-sm" role="alert">
        <h4><i className="fa-solid fa-triangle-exclamation me-2"></i> Error</h4>
        <p>{error}</p>
        <Link to="/listings" className="btn-wanderlust-dark mt-2">
          Back to all listings
        </Link>
      </div>
    );
  }

  return (
    <div className="form-page-container">
      <div className="mb-3">
        <Link to={`/listings/${id}`} className="text-decoration-none text-muted fw-semibold small d-inline-flex align-items-center gap-1">
          <i className="fa-solid fa-arrow-left"></i> Cancel & back to listing
        </Link>
      </div>

      <div className="form-card">
        <div className="form-card-header">
          <div className="form-card-icon">
            <i className="fa-solid fa-pen-to-square"></i>
          </div>
          <h2 className="form-card-title">Edit Your Listing</h2>
          <p className="form-card-subtitle">Update details, pricing, amenities, and info</p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className={`needs-validation ${validated ? 'was-validated' : ''}`}
        >
          <div className="mb-3">
            <label htmlFor="title" className="form-label-custom">
              Title <span className="text-danger">*</span>
            </label>
            <input
              name="title"
              id="title"
              value={formData.title}
              type="text"
              className="form-control-custom"
              required
              onChange={handleChange}
            />
            <div className="valid-feedback">Title looks good!</div>
            <div className="invalid-feedback">Title is required.</div>
          </div>

          <div className="mb-3">
            <label htmlFor="description" className="form-label-custom">
              Description <span className="text-danger">*</span>
            </label>
            <textarea
              name="description"
              id="description"
              rows="4"
              className="form-control-custom"
              required
              value={formData.description}
              onChange={handleChange}
            ></textarea>
            <div className="valid-feedback">Description looks good!</div>
            <div className="invalid-feedback">Description is required.</div>
          </div>

          <div className="mb-3">
            <label htmlFor="image" className="form-label-custom">
              Image URL <span className="text-danger">*</span>
            </label>
            <input
              name="image"
              id="image"
              value={formData.image}
              type="url"
              className="form-control-custom"
              required
              onChange={handleChange}
            />
            <div className="invalid-feedback">Please enter a valid image URL.</div>
          </div>

          <div className="row">
            <div className="mb-3 col-md-5">
              <label htmlFor="price" className="form-label-custom">
                Price (&#8377; / night) <span className="text-danger">*</span>
              </label>
              <input
                name="price"
                id="price"
                value={formData.price}
                type="number"
                min="0"
                className="form-control-custom"
                required
                onChange={handleChange}
              />
              <div className="invalid-feedback">Price should be valid.</div>
            </div>

            <div className="mb-3 col-md-7">
              <label htmlFor="country" className="form-label-custom">
                Country <span className="text-danger">*</span>
              </label>
              <input
                name="country"
                id="country"
                value={formData.country}
                type="text"
                className="form-control-custom"
                required
                onChange={handleChange}
              />
              <div className="invalid-feedback">Country is required.</div>
            </div>
          </div>

          <div className="mb-3">
            <label htmlFor="location" className="form-label-custom">
              Location / City <span className="text-danger">*</span>
            </label>
            <input
              name="location"
              id="location"
              value={formData.location}
              type="text"
              className="form-control-custom"
              required
              onChange={handleChange}
            />
            <div className="invalid-feedback">Location is required.</div>
          </div>

          {/* Amenities Selector */}
          <div className="mb-4">
            <label className="form-label-custom mb-2">Amenities</label>
            <div className="row g-2">
              {AVAILABLE_AMENITIES.map((amenity) => {
                const checked = formData.amenities.includes(amenity);
                return (
                  <div className="col-4 col-md-4" key={amenity}>
                    <div
                      className={`p-2 rounded-3 border text-center cursor-pointer user-select-none ${
                        checked ? 'border-danger bg-danger-subtle text-danger fw-bold' : 'bg-light text-secondary'
                      }`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => handleAmenityToggle(amenity)}
                    >
                      <input
                        type="checkbox"
                        className="form-check-input me-1"
                        checked={checked}
                        onChange={() => {}}
                      />
                      <span className="small">{amenity}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button className="btn-wanderlust-primary w-100 py-3" type="submit" disabled={submitting}>
            {submitting ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                Saving Changes...
              </>
            ) : (
              <>
                <i className="fa-solid fa-check"></i> Save Changes
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Update;
