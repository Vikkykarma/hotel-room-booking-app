import React, { useState } from 'react';
import {
  FaBars,
  FaTimes,
  FaTachometerAlt,
  FaCalendarCheck,
  FaBed,
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { FaSignOutAlt } from 'react-icons/fa';
import api from '../../api/axios';
import { clearUser } from '../../redux/UserSlice';

const AdminHeader = ({ activeTab, setActiveTab, onRefresh }) => {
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

  const handleTabSelect = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false); // टैब चुनने के बाद साइडबार अपने आप बंद हो जाएगा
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
        className='position-fixed top-0 start-0 h-100 bg-brand-navy text-white shadow-lg d-lg-none d-flex flex-column'
        style={{
          width: '250px',
          zIndex: 1050,
          transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.25s ease-in-out',
        }}
      >
        {/* Sidebar Header */}
        <div className='d-flex justify-content-between align-items-center p-3 border-bottom border-secondary'>
          <span className='fw-bold fs-5'>Hotel Admin</span>
          <button
            type='button'
            className='btn btn-sm btn-outline-light border-0 p-1'
            onClick={() => setSidebarOpen(false)}
            aria-label='Close Menu'
          >
            <FaTimes size={18} />
          </button>
        </div>

        {/* Sidebar Navigation Buttons */}
        <div className='p-3 d-flex flex-column gap-2'>
          <button
            type='button'
            className={`btn text-start d-flex align-items-center gap-2 py-2 px-3 ${
              activeTab === 'dashboard'
                ? 'btn-primary fw-semibold'
                : 'btn-outline-light border-0'
            }`}
            onClick={() => handleTabSelect('dashboard')}
          >
            <FaTachometerAlt />
            <span>Dashboard</span>
          </button>

          <button
            type='button'
            className={`btn text-start d-flex align-items-center gap-2 py-2 px-3 ${
              activeTab === 'bookings'
                ? 'btn-primary fw-semibold'
                : 'btn-outline-light border-0'
            }`}
            onClick={() => handleTabSelect('bookings')}
          >
            <FaCalendarCheck />
            <span>Bookings</span>
          </button>

          <button
            type='button'
            className={`btn text-start d-flex align-items-center gap-2 py-2 px-3 ${
              activeTab === 'rooms'
                ? 'btn-primary fw-semibold'
                : 'btn-outline-light border-0'
            }`}
            onClick={() => handleTabSelect('rooms')}
          >
            <FaBed />
            <span>Rooms</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default AdminHeader;
