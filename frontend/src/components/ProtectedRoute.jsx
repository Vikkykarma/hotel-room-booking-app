import React, { useEffect, useRef } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { showAlert } from './CustomAlert';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, isAuthenticated, loading } = useSelector((state) => state.user);
  const location = useLocation();
  const notifiedRef = useRef(false);

  useEffect(() => {
    if (loading || notifiedRef.current) return;

    if (!isAuthenticated || !user) {
      notifiedRef.current = true;
      showAlert('Kripya aage badhne ke liye pehle login karein.', 'warning');
    } else if (
      allowedRoles.length > 0 &&
      !allowedRoles.includes(user.role || 'user')
    ) {
      notifiedRef.current = true;
      showAlert(
        'Access Denied! Yeh page sirf Admin ke liye authorized hai.',
        'error'
      );
    }
  }, [loading, isAuthenticated, user, allowedRoles]);

  if (loading) {
    return (
      <div className='min-vh-100 d-flex flex-column align-items-center justify-content-center bg-brand-light'>
        <div className='spinner-border text-primary mb-2' role='status'></div>
        <span className='text-muted small fw-semibold'>
          Verifying access...
        </span>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to='/login' state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role || 'user')) {
    return <Navigate to='/' replace />;
  }

  return children;
};

export default ProtectedRoute;
