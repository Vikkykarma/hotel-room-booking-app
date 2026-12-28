import React from 'react';
import { useNavigate } from 'react-router-dom';
import BookingsTable from './BookingTable';

const DashboardOverview = ({
  stats,
  rooms,
  bookings,
  counts,
  setActiveTab,
  setBookingFilter,
  setRoomFilter,
  onAddRoom,
  onRefresh,
  onBookingUpdate,
}) => {
  const navigate = useNavigate();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const formattedDateTime = new Date().toLocaleString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const metricCards = [
    {
      title: 'Total Revenue',
      value: `₹${stats.totalRevenue?.toLocaleString('en-IN') || 0}`,
      sub: 'Confirmed & paid revenue',
      icon: '₹',
      color: 'text-primary bg-primary',
      onClick: () => setActiveTab('bookings'),
    },
    {
      title: 'Total Bookings',
      value: stats.totalBookings || bookings.length,
      sub: 'All recorded reservations',
      icon: '📅',
      color: 'text-info bg-info',
      onClick: () => {
        setActiveTab('bookings');
        setBookingFilter('all');
      },
    },
    {
      title: 'Total Inventory',
      value: rooms.length,
      sub: 'Active rooms across floors',
      icon: '🛏️',
      color: 'text-dark bg-secondary',
      onClick: () => {
        setActiveTab('rooms');
        setRoomFilter('all');
      },
    },
    {
      title: 'Available Rooms',
      value: counts.availableRooms,
      sub: 'Ready for immediate check-in',
      icon: '✓',
      color: 'text-success bg-success',
      onClick: () => {
        setActiveTab('rooms');
        setRoomFilter('available');
      },
    },
    {
      title: 'Booked / Occupied',
      value: counts.bookedRooms,
      sub: 'Click to inspect occupied rooms',
      icon: '🔒',
      color: 'text-danger bg-danger',
      onClick: () => {
        setActiveTab('rooms');
        setRoomFilter('booked');
      },
    },
    {
      title: 'Checked-In Guests',
      value: counts.checkedIn,
      sub: 'Currently staying at hotel',
      icon: '🔑',
      color: 'text-primary bg-primary',
      onClick: () => {
        setActiveTab('bookings');
        setBookingFilter('checked-in');
      },
    },
    {
      title: 'Pending Payments',
      value: counts.pendingPayments,
      sub: 'Awaiting settlement',
      icon: '⏳',
      color: 'text-warning bg-warning',
      onClick: () => {
        setActiveTab('bookings');
        setBookingFilter('pending-payment');
      },
    },
    {
      title: 'Occupancy Rate',
      value: `${
        rooms.length > 0
          ? Math.round((counts.bookedRooms / rooms.length) * 100)
          : 0
      }%`,
      sub: `${counts.bookedRooms} of ${rooms.length} rooms occupied`,
      icon: '%',
      color: 'text-info bg-info',
      onClick: null,
    },
    {
      title: 'Cancelled',
      value: counts.cancelled,
      sub: 'Cancelled reservations',
      icon: '✕',
      color: 'text-danger bg-danger',
      onClick: null,
    },
  ];

  const quickActions = [
    {
      label: 'Add Room',
      icon: '➕',
      bg: 'bg-primary bg-opacity-10 text-primary',
      action: onAddRoom,
    },
    {
      label: 'Edit Homepage',
      icon: '🎨',
      bg: 'bg-warning bg-opacity-10 text-warning',
      action: () => navigate('/admin-content'),
    },
    {
      label: 'All Bookings',
      icon: '📋',
      bg: 'bg-success bg-opacity-10 text-success',
      action: () => {
        setActiveTab('bookings');
        setBookingFilter('all');
      },
    },
    {
      label: 'Manage Rooms',
      icon: '🛏️',
      bg: 'bg-info bg-opacity-10 text-info',
      action: () => {
        setActiveTab('rooms');
        setRoomFilter('all');
      },
    },
    {
      label: 'Available',
      icon: '✅',
      bg: 'bg-success bg-opacity-10 text-success',
      action: () => {
        setActiveTab('rooms');
        setRoomFilter('available');
      },
    },
    {
      label: 'Booked Rooms',
      icon: '🔒',
      bg: 'bg-danger bg-opacity-10 text-danger',
      action: () => {
        setActiveTab('rooms');
        setRoomFilter('booked');
      },
    },
    {
      label: 'Checked-In',
      icon: '🔑',
      bg: 'bg-primary bg-opacity-10 text-primary',
      action: () => {
        setActiveTab('bookings');
        setBookingFilter('checked-in');
      },
    },
    {
      label: 'Pending Dues',
      icon: '💳',
      bg: 'bg-warning bg-opacity-10 text-warning',
      action: () => {
        setActiveTab('bookings');
        setBookingFilter('pending-payment');
      },
    },
    {
      label: 'Refresh Data',
      icon: '🔄',
      bg: 'bg-secondary bg-opacity-10 text-secondary',
      action: onRefresh,
    },
  ];

  return (
    <div className='row g-4'>
      {/* Top Left: Welcome Banner & Metric Cards */}
      <div className='col-xl-8'>
        <div
          className='rounded-4 p-4 mb-4 text-white shadow-sm d-flex justify-content-between align-items-center flex-wrap gap-3'
          style={{
            background: 'linear-gradient(135deg, #0d6efd 0%, #0a58ca 100%)',
          }}
        >
          <div>
            <div className='d-flex align-items-center gap-2 small opacity-75 mb-2'>
              <span>🏨</span>
              <span>{formattedDateTime}</span>
            </div>
            <div className='fs-6 opacity-90'>{getGreeting()},</div>
            <div className='d-flex align-items-center gap-2 flex-wrap mt-1'>
              <h3 className='fw-bold mb-0'>Hotel Administrator</h3>
              <span className='badge bg-white bg-opacity-25 text-white fw-semibold'>
                Super Admin
              </span>
            </div>
          </div>

          <button
            type='button'
            onClick={() => navigate('/admin-content')}
            className='btn btn-light fw-bold rounded-pill px-4 py-2 text-primary shadow-sm'
          >
            🎨 Customize Homepage
          </button>
        </div>

        <div className='row g-3'>
          {metricCards.map((card, index) => (
            <div className='col-md-4 col-sm-6' key={index}>
              <div
                className='card rounded-4 p-3 clean-card border-0 shadow-sm h-100'
                style={{ cursor: card.onClick ? 'pointer' : 'default' }}
                onClick={card.onClick || undefined}
              >
                <div className='d-flex justify-content-between align-items-start'>
                  <div>
                    <span className='text-muted small fw-semibold'>
                      {card.title}
                    </span>
                    <h4 className='fw-bold my-1 mb-0'>{card.value}</h4>
                    <div className='text-muted' style={{ fontSize: '11px' }}>
                      {card.sub}
                    </div>
                  </div>
                  <div
                    className={`rounded-3 bg-opacity-10 p-2 fw-bold ${card.color}`}
                  >
                    {card.icon}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Right: Quick Actions */}
      <div className='col-xl-4'>
        <div className='card rounded-4 p-3 clean-card border-0 shadow-sm h-100'>
          <h6 className='fw-bold mb-3 px-1'>Quick actions</h6>
          <div className='row g-2'>
            {quickActions.map((tile, idx) => (
              <div className='col-4' key={idx}>
                <button
                  type='button'
                  onClick={tile.action}
                  className='btn w-100 h-100 p-2 rounded-3 border bg-light bg-opacity-50 d-flex flex-column align-items-center justify-content-center text-center'
                  style={{ minHeight: '88px' }}
                >
                  <span
                    className={`rounded-3 d-flex align-items-center justify-content-center mb-2 ${tile.bg}`}
                    style={{ width: '34px', height: '34px' }}
                  >
                    {tile.icon}
                  </span>
                  <span
                    className='fw-semibold text-dark lh-sm'
                    style={{ fontSize: '11px' }}
                  >
                    {tile.label}
                  </span>
                </button>
              </div>
            ))}
          </div>

          <div className='mt-auto pt-3'>
            <div className='p-3 rounded-3 bg-light border'>
              <div className='d-flex justify-content-between align-items-center mb-1'>
                <span className='small fw-bold text-dark'>
                  Room Availability
                </span>
                <span className='badge bg-success'>
                  {counts.availableRooms}/{rooms.length} Free
                </span>
              </div>
              <div className='progress' style={{ height: '8px' }}>
                <div
                  className='progress-bar bg-success'
                  role='progressbar'
                  style={{
                    width: `${
                      rooms.length > 0
                        ? (counts.availableRooms / rooms.length) * 100
                        : 0
                    }%`,
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Full-Width Section: Recent 5 Bookings (Sidebar se Right Corner tak) */}
      <div className='col-12'>
        <div className='d-flex justify-content-between align-items-center mb-3'>
          <div>
            <h6 className='fw-bold mb-0'>Recent Bookings (Latest 5)</h6>
            <span className='text-muted small'>
              Latest guest reservations & live status updates
            </span>
          </div>
          <button
            type='button'
            className='btn btn-sm btn-outline-primary rounded-pill px-3 fw-semibold'
            onClick={() => {
              setActiveTab('bookings');
              setBookingFilter('all');
            }}
          >
            View All ({bookings.length})
          </button>
        </div>

        <BookingsTable
          bookings={bookings.slice(0, 5)}
          onBookingUpdate={onBookingUpdate}
        />
      </div>
    </div>
  );
};

export default DashboardOverview;
