import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaCrown } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import api from '../api/axios';
import { clearUser } from '../redux/UserSlice';

const Navbar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.user);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const handleLoginClick = () => {
    scrollToTop();
    navigate('/login');
  };

  const handleDashboardClick = () => {
    scrollToTop();
    if (user?.role === 'admin') {
      navigate('/admin');
    } else {
      navigate('/userdashboard');
    }
  };

  const handleLogout = async () => {
    try {
      await api.post('/profile/logout');
    } catch (error) {
      console.error('Logout failed:', error.response?.data || error.message);
    } finally {
      dispatch(clearUser());
      navigate('/login', { replace: true });
    }
  };

  return (
    <div
      className='position-fixed top-0 start-0 w-100'
      style={{ zIndex: 1030, pointerEvents: 'none' }}
    >
      <div className='container-lg px-0 px-lg-3'>
        <nav
          className='navbar navbar-expand-lg navbar-light position-relative mx-auto royalstay-navbar'
          style={{ pointerEvents: 'auto' }}
        >
          <svg
            className='royalstay-curve-bg'
            viewBox='0 0 1080 66'
            preserveAspectRatio='none'
            aria-hidden='true'
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              zIndex: -1,
              pointerEvents: 'none',
              filter: 'drop-shadow(0 6px 14px rgba(0, 0, 0, 0.14))',
            }}
          >
            <path
              d='M0,0 C34,0 58,66 118,66 L962,66 C1022,66 1046,0 1080,0 Z'
              fill='#ffffff'
            />
          </svg>

          <div className='container-fluid px-0 d-flex justify-content-between align-items-center'>
            <Link
              className='navbar-brand fw-bold fs-4 d-flex align-items-center gap-1 m-0'
              to='/'
              onClick={scrollToTop}
              style={{ color: '#e61919', letterSpacing: '-0.5px' }}
            >
              <FaCrown size={20} />
              <span className='fst-italic fw-bolder'>ROYALSTAY</span>
              <span
                className='fst-italic fw-bold'
                style={{ fontSize: '0.7rem', marginTop: '6px' }}
              >
                .IN
              </span>
            </Link>

            <button
              className='navbar-toggler border-0 shadow-none p-1'
              type='button'
              data-bs-toggle='offcanvas'
              data-bs-target='#offcanvasNavbar'
              aria-controls='offcanvasNavbar'
            >
              <span className='navbar-toggler-icon'></span>
            </button>

            <div
              className='offcanvas offcanvas-end bg-white'
              tabIndex='-1'
              id='offcanvasNavbar'
              style={{
                width: '280px',
                backgroundColor: '#ffffff',
                zIndex: 1055,
              }}
            >
              <div className='offcanvas-header border-bottom bg-white'>
                <h5
                  className='offcanvas-title fw-bold fst-italic d-flex align-items-center gap-2'
                  style={{ color: '#e61919' }}
                >
                  <FaCrown />
                  <span>ROYALSTAY.IN</span>
                </h5>
                <button
                  type='button'
                  className='btn-close'
                  data-bs-dismiss='offcanvas'
                ></button>
              </div>

              <div className='offcanvas-body bg-white align-items-lg-center'>
                <ul className='navbar-nav mx-auto align-items-lg-center gap-lg-3 gap-xl-5'>
                  <li className='nav-item' data-bs-dismiss='offcanvas'>
                    <Link
                      className='nav-link customlink d-flex align-items-center gap-2 p-1'
                      to='/'
                      onClick={scrollToTop}
                      title='Home'
                      aria-label='Home'
                    >
                      <span className='fw-semibold text-dark'>Home</span>
                    </Link>
                  </li>
                  <li className='nav-item' data-bs-dismiss='offcanvas'>
                    <Link
                      className='nav-link customlink d-flex align-items-center gap-2 p-1'
                      to='/select-room'
                      onClick={scrollToTop}
                      title='Suites'
                      aria-label='Suites'
                    >
                      <span className='fw-semibold text-dark'>Suites</span>
                    </Link>
                  </li>
                  <li className='nav-item' data-bs-dismiss='offcanvas'>
                    <a
                      className='nav-link customlink d-flex align-items-center gap-2 p-1'
                      href='/#amenities'
                      title='Amenities'
                      aria-label='Amenities'
                    >
                      <span className='fw-semibold text-dark'>Amenities</span>
                    </a>
                  </li>
                  <li className='nav-item' data-bs-dismiss='offcanvas'>
                    <a
                      className='nav-link customlink d-flex align-items-center gap-2 p-1'
                      href='/#safety'
                      title='Safety'
                      aria-label='Safety'
                    >
                      <span className='fw-semibold text-dark'>Safety</span>
                    </a>
                  </li>
                  <li className='nav-item' data-bs-dismiss='offcanvas'>
                    <a
                      href='https://wa.me'
                      target='_blank'
                      rel='noopener noreferrer'
                      className='nav-link customlink d-flex align-items-center gap-2 p-1'
                      title='Support'
                      aria-label='Support'
                    >
                      <span className='fw-semibold text-dark'>Support</span>
                    </a>
                  </li>
                </ul>

                <div
                  className='d-flex align-items-center justify-content-between mt-3 mt-lg-0 gap-3'
                  data-bs-dismiss='offcanvas'
                >
                  {user || isAuthenticated ? (
                    <>
                      <button
                        className='btn fw-semibold text-white px-4 py-2 border-0'
                        style={{
                          backgroundColor: '#0066ff',
                          borderRadius: '10px',
                          fontSize: '0.9rem',
                          lineHeight: 1.1,
                        }}
                        onClick={handleDashboardClick}
                      >
                        Dashboard
                      </button>
                      <button
                        className='btn fw-semibold text-white px-4 py-2 border-0'
                        style={{
                          backgroundColor: 'red',
                          borderRadius: '10px',
                          fontSize: '0.9rem',
                          lineHeight: 1.1,
                        }}
                        onClick={handleLogout}
                      >
                        Logout
                      </button>
                    </>
                  ) : (
                    <button
                      className='btn fw-semibold text-white px-4 py-2 border-0'
                      style={{
                        backgroundColor: '#0066ff',
                        borderRadius: '10px',
                        fontSize: '0.9rem',
                        lineHeight: 1.1,
                      }}
                      onClick={handleLoginClick}
                    >
                      Login
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </nav>
      </div>
    </div>
  );
};

export default Navbar;
