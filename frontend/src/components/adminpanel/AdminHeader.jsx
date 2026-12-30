import React, { useState } from 'react';
import { FaBars, FaTimes, FaSignOutAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api from '../../api/axios';
import { clearUser } from '../../redux/UserSlice';

const AdminHeader = ({
  activeTab,
  setActiveTab,
  bookingFilter,
  setBookingFilter,
  roomFilter,
  setRoomFilter,
  counts = {},
  onAddRoom,
  onRefresh,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleLogout = async () => {
    setSidebarOpen(false);
    try {
      await api.post('/profile/logout');
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      dispatch(clearUser());
      navigate('/login', { replace: true });
    }
  };

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: '📊',
      active: activeTab === 'dashboard',
      onClick: () => setActiveTab('dashboard'),
    },
    {
      id: 'all-bookings',
      label: 'All Bookings',
      icon: '📋',
      badge: counts.totalBookings,
      active: activeTab === 'bookings' && bookingFilter === 'all',
      onClick: () => {
        setActiveTab('bookings');
        if (setBookingFilter) setBookingFilter('all');
      },
    },
    {
      id: 'checked-in',
      label: 'Checked-In Guests',
      icon: '🔑',
      badge: counts.checkedIn,
      active: activeTab === 'bookings' && bookingFilter === 'checked-in',
      onClick: () => {
        setActiveTab('bookings');
        if (setBookingFilter) setBookingFilter('checked-in');
      },
    },
    {
      id: 'pending-payments',
      label: 'Pending Payments',
      icon: '⏳',
      badge: counts.pendingPayments,
      active: activeTab === 'bookings' && bookingFilter === 'pending-payment',
      onClick: () => {
        setActiveTab('bookings');
        if (setBookingFilter) setBookingFilter('pending-payment');
      },
    },
    {
      id: 'manage-rooms',
      label: 'Manage Rooms',
      icon: '🛏️',
      badge: counts.totalRooms,
      active: activeTab === 'rooms' && roomFilter === 'all',
      onClick: () => {
        setActiveTab('rooms');
        if (setRoomFilter) setRoomFilter('all');
      },
    },
    {
      id: 'booked-rooms',
      label: 'Booked Rooms',
      icon: '🔒',
      badge: counts.bookedRooms,
      active: activeTab === 'rooms' && roomFilter === 'booked',
      onClick: () => {
        setActiveTab('rooms');
        if (setRoomFilter) setRoomFilter('booked');
      },
    },
    {
      id: 'meals-extras',
      label: 'Meals & Extra Stuff',
      icon: '🍽️',
      active: activeTab === 'meals-extras',
      onClick: () => setActiveTab('meals-extras'),
    },
    {
      id: 'notifications-messages',
      label: 'Notifications & Queries',
      icon: '🔔',
      active: activeTab === 'notifications-messages',
      onClick: () => setActiveTab('notifications-messages'),
    },
    {
      id: 'home-page',
      label: 'Home Page',
      icon: '🛖',
      onClick: () => navigate('/'),
    },
  ];

  const handleItemClick = (action) => {
    action();
    setSidebarOpen(false);
  };

  return (
    <>
      <header className='bg-brand-navy text-white border-bottom border-secondary py-2 px-3 px-md-4 shadow-sm'>
        <div className='d-flex justify-content-between align-items-center'>
          {/* Left: Toggle Button & Mobile Title */}
          <div className='d-flex align-items-center gap-2 d-lg-none'>
            <button
              type='button'
              className='btn btn-outline-light btn-sm border-0 p-1 d-flex align-items-center'
              onClick={() => setSidebarOpen(true)}
              aria-label='Open Menu'
            >
              <FaBars size={20} />
            </button>
            <span className='fw-bold fs-6'>Hotel Admin</span>
          </div>

          {/* Right: Connection Status, Refresh & Profile */}
          <div className='d-flex align-items-center gap-2 gap-sm-3 ms-auto'>
            <span className='small text-white-50 d-none d-sm-inline-flex align-items-center'>
              <span
                className='d-inline-block rounded-circle bg-success me-1'
                style={{ width: '8px', height: '8px' }}
              ></span>
              Live Connected
            </span>

            <button
              type='button'
              className='btn btn-outline-light btn-sm rounded-pill px-3 fw-semibold'
              onClick={onRefresh}
            >
              Refresh
            </button>

            <div className='d-flex align-items-center gap-2 border-start border-secondary ps-2 ps-sm-3'>
              <div
                className='rounded-circle bg-white text-primary fw-bold d-flex align-items-center justify-content-center'
                style={{ width: '34px', height: '34px', fontSize: '13px' }}
              >
                SA
              </div>
              <div className='lh-sm d-none d-sm-block'>
                <div className='fw-semibold small'>Hotel Administrator</div>
                <span className='text-white-50' style={{ fontSize: '11px' }}>
                  Super Admin
                </span>
              </div>
              <button
                type='button'
                className='btn btn-danger btn-sm rounded-pill px-3 fw-semibold d-flex align-items-center gap-1'
                onClick={handleLogout}
              >
                <FaSignOutAlt />
                <span className='d-none d-sm-inline'>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Toggle Sidebar & Backdrop */}
      {sidebarOpen && (
        <div
          className='position-fixed top-0 start-0 w-100 h-100 d-lg-none'
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)', zIndex: 1045 }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className='position-fixed top-0 start-0 h-100 bg-brand-navy text-white shadow-lg d-lg-none d-flex flex-column p-3'
        style={{
          width: '295px',
          maxWidth: '85vw',
          zIndex: 1050,
          transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.25s ease-in-out',
        }}
      >
        {/* Sidebar Header */}
        <div className='d-flex justify-content-between align-items-center pb-3 mb-3 border-bottom border-secondary'>
          <div className='d-flex align-items-center gap-2'>
            <div
              className='rounded-3 bg-primary d-flex align-items-center justify-content-center fw-bold text-white'
              style={{ width: '36px', height: '36px' }}
            >
              H
            </div>
            <div>
              <div className='fw-bold small lh-sm'>Hotel Management</div>
              <div className='text-white-50' style={{ fontSize: '11px' }}>
                Super Admin Panel
              </div>
            </div>
          </div>
          <button
            type='button'
            className='btn btn-sm btn-outline-light border-0 p-1'
            onClick={() => setSidebarOpen(false)}
            aria-label='Close Menu'
          >
            <FaTimes size={18} />
          </button>
        </div>

        {/* All Sidebar Navigation Buttons */}
        <ul className='nav nav-pills flex-column gap-1 mb-auto overflow-y-auto pe-1'>
          {navItems.map((item) => (
            <li className='nav-item' key={item.id}>
              <button
                type='button'
                onClick={() => handleItemClick(item.onClick)}
                className={`nav-link w-100 d-flex justify-content-between align-items-center text-start rounded-3 py-2 px-3 small fw-semibold ${
                  item.active ? 'active bg-primary text-white' : 'text-white-50'
                }`}
              >
                <span>
                  <span className='me-2'>{item.icon}</span>
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span className='badge rounded-pill bg-white text-dark'>
                    {item.badge}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>

        {/* Bottom Action Buttons */}
        <div className='pt-3 mt-2 border-top border-secondary d-grid gap-2'>
          {onAddRoom && (
            <button
              type='button'
              onClick={() => handleItemClick(onAddRoom)}
              className='btn btn-primary btn-sm rounded-3 fw-semibold'
            >
              + Add New Room
            </button>
          )}
          <button
            type='button'
            onClick={() => handleItemClick(onRefresh)}
            className='btn btn-outline-light btn-sm rounded-3 fw-semibold'
          >
            ↻ Sync Live Data
          </button>
          <button
            type='button'
            onClick={handleLogout}
            className='btn btn-danger btn-sm rounded-3 fw-semibold'
          >
            🚪 Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default AdminHeader;
