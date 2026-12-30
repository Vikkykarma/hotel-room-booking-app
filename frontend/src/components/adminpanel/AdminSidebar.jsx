import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api from '../../api/axios';
import { clearUser } from '../../redux/UserSlice';

const AdminSidebar = ({
  activeTab,
  setActiveTab,
  bookingFilter,
  setBookingFilter,
  roomFilter,
  setRoomFilter,
  counts,
  onAddRoom,
  onRefresh,
}) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleLogout = async () => {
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
        setBookingFilter('all');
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
        setBookingFilter('checked-in');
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
        setBookingFilter('pending-payment');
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
        setRoomFilter('all');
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
        setRoomFilter('booked');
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

  return (
    <aside
      className='bg-brand-navy text-white d-none d-lg-flex flex-column flex-shrink-0 p-3 shadow'
      style={{ width: '290px' }}
    >
      <div className='d-flex align-items-center gap-2 pb-3 mb-3 border-bottom border-secondary'>
        <div
          className='rounded-3 bg-primary d-flex align-items-center justify-content-center fw-bold text-white'
          style={{ width: '38px', height: '38px' }}
        >
          H
        </div>
        <div>
          <div className='fw-bold small lh-sm'>Hotel Management</div>
          <div className='text-white-50' style={{ fontSize: '11px' }}>
            Property Control System
          </div>
        </div>
      </div>

      <div
        className='text-uppercase text-white-50 fw-bold px-2 mb-2'
        style={{ fontSize: '11px', letterSpacing: '0.8px' }}
      >
        Super Admin
      </div>

      <ul className='nav nav-pills flex-column gap-1 mb-auto'>
        {navItems.map((item) => (
          <li className='nav-item' key={item.id}>
            <button
              type='button'
              onClick={item.onClick}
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

      <div className='pt-3 border-top border-secondary d-grid gap-2'>
        <button
          type='button'
          onClick={onAddRoom}
          className='btn btn-primary btn-sm rounded-3 fw-semibold'
        >
          + Add New Room
        </button>
        <button
          type='button'
          onClick={onRefresh}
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
  );
};

export default AdminSidebar;
