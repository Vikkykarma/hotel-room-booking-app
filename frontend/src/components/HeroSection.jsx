import React, { useState } from 'react';
import {
  FaHotel,
  FaMapMarkedAlt,
  FaCalendarAlt,
  FaBed,
  FaUsers,
  FaSearch,
  FaBolt,
  FaShieldAlt,
  FaHeadset,
  FaStar,
} from 'react-icons/fa';
import { STATIC_MEDIA } from './adminpanel/MediaHelper';

const buildDirectionsUrl = (lat, lng, travelMode = 'driving') => {
  const url = new URL('/maps/dir/', 'https://google.com');
  url.searchParams.set('api', '1');
  url.searchParams.set('destination', `${lat},${lng}`);
  url.searchParams.set('travelmode', travelMode);
  return url.toString();
};

const HOTEL_MAP_URL = buildDirectionsUrl('22.7196', '75.8577', 'driving');

const HeroSection = ({
  handleInputChange,
  updateCount,
  bookingData,
  handleSearch,
  customHero,
}) => {
  const [activeCategory, setActiveCategory] = useState('Hotels');
  const today = new Date().toISOString().split('T')[0];

  const minGuests = Math.max(1, Number(customHero?.minGuests || 1));
  const maxGuests = Math.max(minGuests, Number(customHero?.maxGuests || 10));

  const categories = [
    { name: 'Hotels', icon: <FaHotel /> },
    { name: 'Map', icon: <FaMapMarkedAlt />, mapUrl: HOTEL_MAP_URL },
  ];

  const valueHighlights = [
    {
      icon: <FaBolt className='fs-5' />,
      title: 'Fast Booking',
      sub: 'Simple & Fast',
    },
    {
      icon: <FaShieldAlt className='fs-5' />,
      title: 'Secure Payments',
      sub: '100% Safe',
    },
    {
      icon: <FaHeadset className='fs-5' />,
      title: 'Customer Support',
      sub: '24/7 Available',
    },
  ];

  const videoSource = customHero?.videoUrl || STATIC_MEDIA.heroVideo;
  const heroTitle = customHero?.title || 'Explore RoyalStay';
  const heroSubtitle = customHero?.subtitle || 'in your way!';

  return (
    <div>
      <header
        id='home'
        className='text-white d-flex align-items-center justify-content-center position-relative overflow-hidden'
        style={{
          minHeight: '100vh',
          paddingTop: '95px',
          paddingBottom: '45px',
        }}
      >
        <video
          key={videoSource}
          autoPlay
          loop
          muted
          playsInline
          className='position-absolute top-0 start-0 w-100 h-100'
          style={{ objectFit: 'cover', zIndex: 0 }}
        >
          <source src={videoSource} type='video/mp4' />
        </video>

        <div
          className='position-absolute top-0 start-0 w-100 h-100'
          style={{
            background:
              'linear-gradient(to bottom, rgba(15, 23, 42, 0.35), rgba(15, 23, 42, 0.58))',
            zIndex: 1,
          }}
        />

        <div
          className='container text-center position-relative'
          style={{ zIndex: 3 }}
        >
          <h1
            className='display-3 fw-bold mb-1'
            style={{ textShadow: '0 2px 15px rgba(0,0,0,0.35)' }}
          >
            {heroTitle}
          </h1>
          <p
            className='display-6 fst-italic fw-semibold mb-4 d-flex align-items-center justify-content-center gap-2'
            style={{ textShadow: '0 2px 12px rgba(0,0,0,0.35)' }}
          >
            <span>{heroSubtitle}</span>
            <FaStar className='text-info fs-3' />
          </p>

          <div
            className='card border-0 bg-white text-dark text-start mx-auto shadow-lg p-3 p-md-4'
            style={{
              maxWidth: '1060px',
              borderRadius: '20px',
            }}
          >
            <div className='d-flex flex-wrap gap-3 pb-3 mb-3 border-bottom'>
              {categories.map((cat) => {
                const isActive = activeCategory === cat.name;
                const tabStyle = {
                  borderBottom: isActive
                    ? '2px solid #0d6efd'
                    : '2px solid transparent',
                  borderRadius: 0,
                };

                if (cat.mapUrl) {
                  return (
                    <a
                      key={cat.name}
                      href={cat.mapUrl}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='btn btn-sm border-0 fw-semibold d-flex align-items-center gap-2 px-2 py-1 text-muted text-decoration-none'
                      style={tabStyle}
                    >
                      <span className='fs-6 d-flex align-items-center text-primary'>
                        {cat.icon}
                      </span>
                      <span>{cat.name}</span>
                    </a>
                  );
                }
                return (
                  <button
                    key={cat.name}
                    type='button'
                    onClick={() => setActiveCategory(cat.name)}
                    className={`btn btn-sm border-0 fw-semibold d-flex align-items-center gap-2 px-2 py-1 ${
                      isActive ? 'text-primary' : 'text-muted'
                    }`}
                    style={tabStyle}
                  >
                    <span className='fs-6 d-flex align-items-center'>
                      {cat.icon}
                    </span>
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>
            <form onSubmit={handleSearch}>
              <div className='row g-2 align-items-stretch'>
                <div className='col-6 col-md-6 col-lg-2'>
                  <div className='border rounded-3 p-2 h-100 bg-light bg-opacity-50 d-flex flex-column justify-content-center'>
                    <label
                      className='form-label fw-bold text-muted mb-1 d-flex align-items-center gap-1'
                      style={{ fontSize: '0.68rem', letterSpacing: '0.5px' }}
                    >
                      <FaCalendarAlt className='text-primary' />
                      <span>CHECK-IN</span>
                    </label>
                    <input
                      type='date'
                      name='checkIn'
                      min={today}
                      className='form-control form-control-sm border-0 bg-transparent fw-bold p-0'
                      value={bookingData.checkIn}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div className='col-6 col-md-6 col-lg-2'>
                  <div className='border rounded-3 p-2 h-100 bg-light bg-opacity-50 d-flex flex-column justify-content-center'>
                    <label
                      className='form-label fw-bold text-muted mb-1 d-flex align-items-center gap-1'
                      style={{ fontSize: '0.68rem', letterSpacing: '0.5px' }}
                    >
                      <FaCalendarAlt className='text-primary' />
                      <span>CHECK-OUT</span>
                    </label>
                    <input
                      type='date'
                      name='checkOut'
                      min={bookingData.checkIn || today}
                      className='form-control form-control-sm border-0 bg-transparent fw-bold p-0'
                      value={bookingData.checkOut}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div className='col-6 col-md-6 col-lg-3'>
                  <div className='border rounded-3 p-2 h-100 bg-light bg-opacity-50 d-flex flex-column justify-content-center'>
                    <label
                      className='form-label fw-bold text-muted mb-1 d-flex align-items-center gap-1'
                      style={{ fontSize: '0.68rem', letterSpacing: '0.5px' }}
                    >
                      <FaBed className='text-primary' />
                      <span>ROOMS</span>
                    </label>
                    <div className='d-flex align-items-center justify-content-between flex-nowrap gap-1'>
                      <button
                        type='button'
                        className='btn btn-sm btn-outline-primary p-0 d-flex align-items-center justify-content-center flex-shrink-0 fw-bold'
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '6px',
                        }}
                        onClick={() => updateCount('rooms', -1)}
                        disabled={bookingData.rooms <= 1}
                      >
                        -
                      </button>
                      <span className='fw-bold small text-nowrap px-1'>
                        {bookingData.rooms} Room
                        {bookingData.rooms > 1 ? 's' : ''}
                      </span>
                      <button
                        type='button'
                        className='btn btn-sm btn-outline-primary p-0 d-flex align-items-center justify-content-center flex-shrink-0 fw-bold'
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '6px',
                        }}
                        onClick={() => updateCount('rooms', 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <div className='col-6 col-md-6 col-lg-3'>
                  <div className='border rounded-3 p-2 h-100 bg-light bg-opacity-50 d-flex flex-column justify-content-center'>
                    <label
                      className='form-label fw-bold text-muted mb-1 d-flex align-items-center justify-content-between'
                      style={{ fontSize: '0.68rem', letterSpacing: '0.5px' }}
                    >
                      <span className='d-flex align-items-center gap-1'>
                        <FaUsers className='text-primary' />
                        <span>GUESTS</span>
                      </span>
                      <span className='text-primary'>Max {maxGuests}</span>
                    </label>
                    <div className='d-flex align-items-center justify-content-between flex-nowrap gap-1'>
                      <button
                        type='button'
                        className='btn btn-sm btn-outline-primary p-0 d-flex align-items-center justify-content-center flex-shrink-0 fw-bold'
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '6px',
                        }}
                        onClick={() => updateCount('guests', -1)}
                        disabled={bookingData.guests <= minGuests}
                      >
                        -
                      </button>
                      <span className='fw-bold small text-nowrap px-1'>
                        {bookingData.guests} Guest
                        {bookingData.guests > 1 ? 's' : ''}
                      </span>
                      <button
                        type='button'
                        className='btn btn-sm btn-outline-primary p-0 d-flex align-items-center justify-content-center flex-shrink-0 fw-bold'
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '6px',
                        }}
                        onClick={() => updateCount('guests', 1)}
                        disabled={bookingData.guests >= maxGuests}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <div className='col-12 col-lg-2 d-flex'>
                  <button
                    type='submit'
                    className='btn btn-brand-blue w-100 rounded-3 fw-bold fs-6 d-flex align-items-center justify-content-center gap-2 py-2'
                  >
                    <FaSearch />
                    <span>Search</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </header>

      <div className='bg-white border-bottom py-3 shadow-sm'>
        <div className='container'>
          <div className='row g-3 justify-content-between align-items-center'>
            {valueHighlights.map((item, idx) => (
              <div
                key={idx}
                className='col-6 col-sm-4 col-lg d-flex align-items-center gap-3'
              >
                <div
                  className='rounded-circle bg-primary bg-opacity-10 text-primary d-flex align-items-center justify-content-center flex-shrink-0'
                  style={{ width: '40px', height: '40px' }}
                >
                  {item.icon}
                </div>
                <div>
                  <div className='fw-bold small text-dark'>{item.title}</div>
                  <div className='text-muted' style={{ fontSize: '0.75rem' }}>
                    {item.sub}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;
