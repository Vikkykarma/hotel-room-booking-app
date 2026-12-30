import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api from '../api/axios';
import { fetchUser } from '../redux/UserSlice';
import { requestAndSaveFcmToken } from '../firebase';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (isLogin) {
      try {
        const res = await api.post('/profile/login', { email, password });
        await dispatch(fetchUser());
        await requestAndSaveFcmToken();
        alert(res.data?.message || 'Login successful!');
        const loggedUser = res.data?.user;
        const redirectPath =
          location.state?.from?.pathname ||
          (loggedUser?.role === 'admin' ? '/admin' : '/');
        navigate(redirectPath, { replace: true });
      } catch (error) {
        alert(error.response?.data?.message || 'Login failed');
      } finally {
        setLoading(false);
      }
    } else {
      try {
        const res = await api.post('/profile/register', {
          email,
          password,
          confirmPassword,
        });
        alert(res.data?.message || 'Registered successfully! Please login.');
        setIsLogin(true);
        setPassword('');
        setConfirmPassword('');
      } catch (error) {
        alert(error.response?.data?.message || 'Registration failed');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div
      className='min-vh-100 d-flex align-items-center text-white position-relative'
      style={{
        backgroundImage: `linear-gradient(to right, rgba(10, 15, 30, 0.72), rgba(10, 15, 30, 0.45)), url('/img1.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className='container py-5'>
        <div className='row align-items-center justify-content-between g-5'>
          <div className='col-lg-6 text-start'>
            <h3
              className='fw-bold fst-italic mb-3'
              style={{ color: '#ff3b30', letterSpacing: '1px' }}
            >
              ROYALSTAY<span className='fs-6'>.IN</span>
            </h3>

            <h1 className='display-5 fw-bold text-uppercase mb-3'>
              EXPLORE HORIZONS
            </h1>

            <p className='lead text-white-50' style={{ maxWidth: '480px' }}>
              Book luxury rooms, curated stays, and unforgettable journeys with
              confidence. Welcome to RoyalStay.
            </p>
          </div>

          <div className='col-lg-5 d-flex justify-content-lg-end justify-content-center'>
            <div
              className='p-4 p-md-5 rounded-4 shadow-lg w-100'
              style={{
                maxWidth: '430px',
                backgroundColor: 'rgba(15, 23, 42, 0.48)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.22)',
              }}
            >
              <h3 className='fw-bold mb-1'>
                {isLogin ? 'Welcome Back!' : 'Create Account'}
              </h3>
              <p className='small text-white-50 mb-4'>
                {isLogin
                  ? 'Login to continue your booking'
                  : 'Sign up to start your journey'}
              </p>

              <form onSubmit={handleSubmit}>
                <label className='form-label small fw-semibold mb-1'>
                  Email Address
                </label>
                <div
                  className='input-group mb-3 rounded-3 overflow-hidden'
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                  }}
                >
                  <span className='input-group-text bg-transparent text-white border-0 small'>
                    Email
                  </span>
                  <span className='text-white-50 d-flex align-items-center'>
                    |
                  </span>
                  <input
                    type='email'
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className='form-control bg-transparent text-white border-0 shadow-none login-input'
                    placeholder='name@royalstay.in'
                    required
                  />
                </div>

                <label className='form-label small fw-semibold mb-1'>
                  Password
                </label>
                <div
                  className='input-group mb-3 rounded-3 overflow-hidden'
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                  }}
                >
                  <span className='input-group-text bg-transparent text-white border-0 small'>
                    Pass
                  </span>
                  <span className='text-white-50 d-flex align-items-center'>
                    |
                  </span>
                  <input
                    type='password'
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className='form-control bg-transparent text-white border-0 shadow-none login-input'
                    placeholder='Enter your password'
                    required
                  />
                </div>

                {!isLogin && (
                  <>
                    <label className='form-label small fw-semibold mb-1'>
                      Confirm Password
                    </label>
                    <div
                      className='input-group mb-3 rounded-3 overflow-hidden'
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.08)',
                        border: '1px solid rgba(255, 255, 255, 0.3)',
                      }}
                    >
                      <span className='input-group-text bg-transparent text-white border-0 small'>
                        Confirm
                      </span>
                      <span className='text-white-50 d-flex align-items-center'>
                        |
                      </span>
                      <input
                        type='password'
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className='form-control bg-transparent text-white border-0 shadow-none login-input'
                        placeholder='Confirm your password'
                        required
                      />
                    </div>
                  </>
                )}

                <button
                  type='submit'
                  disabled={loading}
                  className='btn btn-primary w-100 py-2 mt-2 fw-semibold rounded-3'
                  style={{ backgroundColor: '#0d6efd' }}
                >
                  {loading ? 'Please wait...' : isLogin ? 'Login' : 'Sign Up'}
                </button>
              </form>

              <div className='d-flex align-items-center my-3'>
                <hr className='flex-grow-1 border-light opacity-25' />
                <span className='px-2 small text-white-50 fst-italic'>or</span>
                <hr className='flex-grow-1 border-light opacity-25' />
              </div>

              <Link
                to='/'
                className='btn btn-outline-light w-100 py-2 rounded-3 fw-medium mb-4'
              >
                👤 Continue as a Guest
              </Link>

              <p className='text-center small mb-0 text-white-75'>
                {isLogin
                  ? "Don't have an account? "
                  : 'Already have an account? '}
                <span
                  onClick={() => {
                    setIsLogin((prev) => !prev);
                    setPassword('');
                    setConfirmPassword('');
                  }}
                  className='text-danger fw-semibold ms-1'
                  style={{ cursor: 'pointer' }}
                >
                  {isLogin ? 'Sign Up' : 'Login'}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
