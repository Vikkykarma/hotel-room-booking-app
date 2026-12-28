import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { FaBars, FaCrown } from 'react-icons/fa';
import api from '../../api/axios';
import { clearUser } from '../../redux/UserSlice';
import { HandleCheckoutDuePayment } from '../../pages/PaymentGateway';
import DashboardSidebar from './DashboardSidebar';
import UserBookings from './UserBooking';
import UserProfile from './UserProfile';

const UserDashBoard = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [activeTab, setActiveTab] = useState('bookings');

  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.user);
  const latestBooking = location.state?.booking;

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await api.get('/user/booking/my-bookings');
      const fetchedList = res.data?.bookings || res.data || [];

      if (
        latestBooking &&
        !fetchedList.some((b) => b._id === latestBooking._id)
      ) {
        setBookings([latestBooking, ...fetchedList]);
      } else {
        setBookings(fetchedList);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      if (latestBooking) {
        setBookings([latestBooking]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    const confirmCancel = window.confirm(
      'Kya aap sach mein yeh booking cancel karna chahte hain?'
    );
    if (!confirmCancel) return;

    try {
      setCancellingId(bookingId);
      const res = await api.patch(`/booking/cancel-booking/${bookingId}`);
      const updatedBooking = res.data?.booking;

      setBookings((prev) =>
        prev.map((b) =>
          b._id === bookingId
            ? updatedBooking || { ...b, bookingStatus: 'Cancelled' }
            : b
        )
      );
      localStorage.setItem('booking_updated', Date.now().toString());
      alert(res.data?.message || 'Booking cancelled successfully.');
    } catch (error) {
      alert(
        error.response?.data?.message ||
          'Booking cancel nahi ho payi. Dobara koshish karein.'
      );
    } finally {
      setCancellingId(null);
    }
  };

  const handlePayDue = (booking) => {
    HandleCheckoutDuePayment(booking, (updatedBooking) => {
      setBookings((prev) =>
        prev.map((b) => (b._id === updatedBooking._id ? updatedBooking : b))
      );
      fetchBookings();
    });
  };

  const handleDirectCheckout = async (bookingId) => {
    if (!window.confirm('Confirm checkout from your stay?')) return;
    try {
      const res = await api.patch(`/booking/checkout/${bookingId}`);
      const updatedBooking = res.data?.booking;
      setBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? updatedBooking : b))
      );
      localStorage.setItem('booking_updated', Date.now().toString());
      alert(res.data?.message || 'Checked out successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Checkout failed.');
    }
  };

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

  return (
    <div className='min-vh-100 bg-brand-light d-flex flex-column flex-lg-row'>
      <div className='d-lg-none bg-white border-bottom px-3 py-3 d-flex justify-content-between align-items-center sticky-top shadow-sm'>
        <div
          className='d-flex align-items-center gap-2 fw-bold fs-5 fst-italic'
          style={{ color: '#e61919' }}
        >
          <FaCrown />
          <span>ROYALSTAY</span>
        </div>
        <button
          className='btn btn-outline-primary btn-sm d-flex align-items-center gap-2 rounded-3 px-3 py-2'
          type='button'
          data-bs-toggle='offcanvas'
          data-bs-target='#userDashboardSidebar'
          aria-controls='userDashboardSidebar'
        >
          <FaBars />
          <span className='fw-semibold'>Menu</span>
        </button>
      </div>

      <div
        className='offcanvas offcanvas-start d-lg-none'
        tabIndex='-1'
        id='userDashboardSidebar'
        style={{ width: '270px' }}
      >
        <DashboardSidebar
          user={user}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          handleLogout={handleLogout}
          isMobile={true}
        />
      </div>

      <aside
        className='d-none d-lg-block border-end bg-white flex-shrink-0 shadow-sm'
        style={{ width: '260px', minHeight: '100vh' }}
      >
        <div className='sticky-top' style={{ height: '100vh' }}>
          <DashboardSidebar
            user={user}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            handleLogout={handleLogout}
            isMobile={false}
          />
        </div>
      </aside>

      <main className='flex-grow-1 pb-5 overflow-hidden'>
        <div className='bg-white border-bottom py-4 px-3 px-md-4 shadow-sm'>
          <div className='d-flex flex-wrap justify-content-between align-items-center gap-3'>
            <div>
              <h3 className='fw-bold mb-1'>
                {activeTab === 'bookings' ? 'My Bookings' : 'My Profile'}
              </h3>
              <p className='text-muted small mb-0'>
                {activeTab === 'bookings'
                  ? 'View and manage all your hotel room & dining reservations'
                  : 'Manage your personal account details'}
              </p>
            </div>
            <button
              onClick={() => navigate('/select-room')}
              className='btn btn-brand-blue rounded-pill px-4 py-2'
            >
              + Book New Room
            </button>
          </div>
        </div>

        <div className='p-3 p-md-4'>
          {activeTab === 'profile' ? (
            <UserProfile user={user} totalBookings={bookings.length} />
          ) : (
            <UserBookings
              bookings={bookings}
              loading={loading}
              latestBooking={latestBooking}
              cancellingId={cancellingId}
              handleCancelBooking={handleCancelBooking}
              handlePayDue={handlePayDue}
              handleDirectCheckout={handleDirectCheckout}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default UserDashBoard;
