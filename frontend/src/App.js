import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import { Routes, Route, useLocation } from 'react-router-dom';
import SelectRoom from './pages/SelectRoom';
import GuestDetails from './pages/GuestDetail';
import AdminPanel from './pages/AdminPanel';
import RoomDetails from './pages/RoomDetail';
import OrderFood from './pages/OrderFood';
import HandleRazorPayment from './pages/PaymentGateway';
import UserDashBoard from './components/userdashboard/UserDashboard.jsx';
import LoginPage from './pages/LoginPage';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { fetchUser } from './redux/UserSlice';
import HomeContentManager from './components/adminpanel/HomeContentManager.jsx';
import AdminBookingDetail from './components/adminpanel/adminbookingdetail/AdminBookingDetail.jsx';
import CustomAlert from './components/CustomAlert.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [pathname, hash]);

  return null;
}

export default function App() {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const isLogin = location.pathname === '/login';
  const isAdmin = location.pathname.startsWith('/admin');
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchUser());
  }, [dispatch]);

  return (
    <div className='bg-brand-light min-vh-100 d-flex flex-column'>
      <CustomAlert />
      <ScrollToTop />

      {!isLogin && !isAdmin && <Navbar />}

      <div
        className='flex-grow-1'
        style={{ paddingTop: isHome || isLogin || isAdmin ? '0px' : '78px' }}
      >
        <Routes>
          {/* Public Routes */}
          <Route path='/login' element={<LoginPage />} />
          <Route path='/' element={<HomePage />} />
          <Route path='/select-room' element={<SelectRoom />} />
          <Route path='/room-details' element={<RoomDetails />} />
          <Route path='/order-food' element={<OrderFood />} />
          <Route path='/booking' element={<GuestDetails />} />
          <Route path='/payment' element={<HandleRazorPayment />} />

          {/* Protected User Route */}
          <Route
            path='/userdashboard'
            element={
              <ProtectedRoute allowedRoles={['user', 'admin']}>
                <UserDashBoard />
              </ProtectedRoute>
            }
          />

          {/* Protected Admin Routes */}
          <Route
            path='/admin'
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminPanel />
              </ProtectedRoute>
            }
          />
          <Route
            path='/admin/booking-detail'
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminBookingDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path='/admin-content'
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <HomeContentManager />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>

      {!isLogin && !isAdmin && <Footer />}
    </div>
  );
}
