import React from 'react';
import { useAuth } from '../context/AuthContext';

const Flash = () => {
  const { flash, clearFlash } = useAuth();

  if (!flash || (!flash.success && !flash.error)) {
    return null;
  }

  return (
    <div className="flash-toast-container">
      {flash.success && (
        <div className="alert flash-toast alert-success" role="alert">
          <div className="d-flex align-items-center">
            <i className="fa-solid fa-circle-check flash-icon"></i>
            <span>{flash.success}</span>
          </div>
          <button
            type="button"
            className="btn-close"
            aria-label="Close"
            onClick={() => clearFlash()}
          ></button>
        </div>
      )}

      {flash.error && (
        <div className="alert flash-toast alert-danger" role="alert">
          <div className="d-flex align-items-center">
            <i className="fa-solid fa-circle-exclamation flash-icon"></i>
            <span>{flash.error}</span>
          </div>
          <button
            type="button"
            className="btn-close"
            aria-label="Close"
            onClick={() => clearFlash()}
          ></button>
        </div>
      )}
    </div>
  );
};

export default Flash;
