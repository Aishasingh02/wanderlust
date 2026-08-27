import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api, useAuth } from '../context/AuthContext';

const AVAILABLE_AMENITIES = ['WiFi', 'AC', 'Parking', 'Pool', 'Kitchen', 'TV'];

const New = () => {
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

  const [validated, setValidated] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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

      const response = await api.post('/listings', payload);
      setFlash({ success: response.data.message || 'New listing created successfully!', error: null });
      navigate('/listings');
    } catch (err) {
      console.error('Error creating listing:', err);
      const errorMsg = err.response?.data?.error || 'Failed to create listing';
      setFlash({ success: null, error: errorMsg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="form-page-container">
      <div className="mb-3">
        <Link to="/listings" className="text-decoration-none text-muted fw-semibold small d-inline-flex align-items-center gap-1">
          <i className="fa-solid fa-arrow-left"></i> Cancel & back
        </Link>
      </div>

      <div className="form-card">
        <div className="form-card-header">
          <div className="form-card-icon">
            <i className="fa-solid fa-house-medical"></i>
          </div>
          <h2 className="form-card-title">Add New Listing</h2>
          <p className="form-card-subtitle">List your property on Wanderlust (Admin Only)</p>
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
              placeholder="e.g. Cozy Beachfront Cottage in Goa"
              type="text"
              className="form-control-custom"
              required
              value={formData.title}
              onChange={handleChange}
            />
            <div className="valid-feedback">Title looks great!</div>
            <div className="invalid-feedback">Please provide a title for your stay.</div>
          </div>

          <div className="mb-3">
            <label htmlFor="description" className="form-label-custom">
              Description <span className="text-danger">*</span>
            </label>
            <textarea
              name="description"
              id="description"
              rows="4"
              placeholder="Describe your space, amenities, vibe, and surroundings..."
              className="form-control-custom"
              required
              value={formData.description}
              onChange={handleChange}
            ></textarea>
            <div className="valid-feedback">Description looks good!</div>
            <div className="invalid-feedback">Please enter a description.</div>
          </div>

          <div className="mb-3">
            <label htmlFor="image" className="form-label-custom">
              Image URL <span className="text-danger">*</span>
            </label>
            <input
              name="image"
              id="image"
              placeholder="https://images.unsplash.com/..."
              type="url"
              className="form-control-custom"
              required
              value={formData.image}
              onChange={handleChange}
            />
            <div className="invalid-feedback">Please enter a valid photo URL.</div>
          </div>

          <div className="row">
            <div className="mb-3 col-md-5">
              <label htmlFor="price" className="form-label-custom">
                Price (&#8377; / night) <span className="text-danger">*</span>
              </label>
              <input
                name="price"
                id="price"
                placeholder="1500"
                type="number"
                min="0"
                className="form-control-custom"
                required
                value={formData.price}
                onChange={handleChange}
              />
              <div className="invalid-feedback">Please enter a valid price.</div>
            </div>

            <div className="mb-3 col-md-7">
              <label htmlFor="country" className="form-label-custom">
                Country <span className="text-danger">*</span>
              </label>
              <input
                name="country"
                id="country"
                placeholder="e.g. India"
                type="text"
                className="form-control-custom"
                required
                value={formData.country}
                onChange={handleChange}
              />
              <div className="invalid-feedback">Please enter the country.</div>
            </div>
          </div>

          <div className="mb-3">
            <label htmlFor="location" className="form-label-custom">
              Location / City <span className="text-danger">*</span>
            </label>
            <input
              name="location"
              id="location"
              placeholder="e.g. Candolim, North Goa"
              type="text"
              className="form-control-custom"
              required
              value={formData.location}
              onChange={handleChange}
            />
            <div className="invalid-feedback">Please enter the city or location.</div>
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
                Creating Listing...
              </>
            ) : (
              <>
                <i className="fa-solid fa-check"></i> Create Listing
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default New;
