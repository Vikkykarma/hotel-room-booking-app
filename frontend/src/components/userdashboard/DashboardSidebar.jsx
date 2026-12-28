import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaCalendarCheck,
  FaUserCircle,
  FaPlusCircle,
  FaHome,
  FaSignOutAlt,
  FaCrown,
} from 'react-icons/fa';

const DashboardSidebar = ({
  user,
  activeTab,
  setActiveTab,
  handleLogout,
  isMobile = false,
}) => {
  const navigate = useNavigate();

  return (
    <div className='d-flex flex-column h-100 p-3 bg-white'>
      {/* Brand Header */}
      <div className='d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom'>
        <div
          className='d-flex align-items-center gap-2 fw-bold fs-5 fst-italic'
          style={{ color: '#e61919', cursor: 'pointer' }}
          onClick={() => navigate('/')}
        >
          <FaCrown />
          <span>ROYALSTAY</span>
        </div>
        {isMobile && (
          <button
            type='button'
            className='btn-close'
            data-bs-dismiss='offcanvas'
            aria-label='Close'
          ></button>
        )}
      </div>

      {/* User Info Card */}
      <div className='bg-light rounded-4 p-3 mb-4 border'>
        <div className='d-flex align-items-center gap-2'>
          <FaUserCircle size={34} className='text-primary flex-shrink-0' />
          <div className='overflow-hidden'>
            <div className='fw-bold text-truncate'>
              {user?.name || 'Valued Guest'}
            </div>
            <small className='text-muted d-block text-truncate'>
              {user?.email || 'guest@royalstay.in'}
            </small>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <ul className='nav nav-pills flex-column gap-2 mb-auto'>
        <li
          className='nav-item'
          data-bs-dismiss={isMobile ? 'offcanvas' : undefined}
        >
          <button
            onClick={() => setActiveTab('bookings')}
            className={`nav-link w-100 text-start d-flex align-items-center gap-2 rounded-3 py-2 px-3 fw-semibold ${
              activeTab === 'bookings'
                ? 'active bg-primary text-white'
                : 'text-dark'
            }`}
          >
            <FaCalendarCheck />
            <span>My Bookings</span>
          </button>
        </li>

        <li
          className='nav-item'
          data-bs-dismiss={isMobile ? 'offcanvas' : undefined}
        >
          <button
            onClick={() => setActiveTab('profile')}
            className={`nav-link w-100 text-start d-flex align-items-center gap-2 rounded-3 py-2 px-3 fw-semibold ${
              activeTab === 'profile'
                ? 'active bg-primary text-white'
                : 'text-dark'
            }`}
          >
            <FaUserCircle />
            <span>My Profile</span>
          </button>
        </li>

        <li
          className='nav-item'
          data-bs-dismiss={isMobile ? 'offcanvas' : undefined}
        >
          <button
            onClick={() => navigate('/select-room')}
            className='nav-link w-100 text-start d-flex align-items-center gap-2 rounded-3 py-2 px-3 fw-semibold text-dark'
          >
            <FaPlusCircle className='text-primary' />
            <span>Book New Room</span>
          </button>
        </li>

        <li
          className='nav-item'
          data-bs-dismiss={isMobile ? 'offcanvas' : undefined}
        >
          <button
            onClick={() => navigate('/')}
            className='nav-link w-100 text-start d-flex align-items-center gap-2 rounded-3 py-2 px-3 fw-semibold text-dark'
          >
            <FaHome className='text-secondary' />
            <span>Back to Home</span>
          </button>
        </li>
      </ul>

      {/* Logout Button */}
      <div className='pt-3 border-top'>
        <button
          onClick={handleLogout}
          className='btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2 rounded-3 fw-semibold py-2'
        >
          <FaSignOutAlt />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default DashboardSidebar;
