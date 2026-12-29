import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { STATIC_MEDIA } from './adminpanel/MediaHelper';

const BANNER_VIDEOS = [
  {
    id: 1,
    tag: '01 / SANCTUARY',
    title: 'Royal Suites & Rooms',
    subtitle: 'Handcrafted comfort with panoramic views & plush bedding',
    src: `${STATIC_MEDIA.roomVideo}`,
  },
  {
    id: 2,
    tag: '02 / WELLNESS',
    title: 'Spa-Inspired Bathrooms',
    subtitle: 'Italian marble finishes, rain showers & deep soaking tubs',
    src: `${STATIC_MEDIA.bathroomVideo}`,
  },
  {
    id: 3,
    tag: '03 / GRANDEUR',
    title: 'Luxury Hotel Corridors',
    subtitle: 'Warm ambient lighting, curated art & timeless architecture',
    src: `${STATIC_MEDIA.corridorVideo}`,
  },
];

const LuxuryBanner = () => {
  const [hoveredId, setHoveredId] = useState(null);
  const navigate = useNavigate();

  const BACKEND_URL =
    process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

  const getVideoUrl = (path) => {
    if (!path) return '';
    return path.startsWith('http') ? path : `${BACKEND_URL}${path}`;
  };

  return (
    <section
      className='position-relative overflow-hidden bg-dark text-white'
      style={{ minHeight: '85vh' }}
    >
      <div
        className='position-absolute top-0 start-0 w-100 text-center pt-4 pt-md-5 px-3'
        style={{
          zIndex: 10,
          background:
            'linear-gradient(to bottom, rgba(10, 10, 10, 0.85), transparent)',
          pointerEvents: 'none',
        }}
      >
        <span
          className='badge rounded-pill px-3 py-2 mb-2 fw-semibold'
          style={{
            backgroundColor: 'rgba(212, 175, 55, 0.2)',
            color: '#f3d06b',
            border: '1px solid rgba(212, 175, 55, 0.5)',
            letterSpacing: '2px',
            fontSize: '0.75rem',
          }}
        >
          THE ROYALSTAY EXPERIENCE
        </span>
        <h1 className='display-5 fw-bold mb-1' style={{ letterSpacing: '1px' }}>
          Step Into Timeless Luxury
        </h1>
        <p
          className='text-light opacity-75 small mx-auto'
          style={{ maxWidth: '550px' }}
        >
          Hover over each space to explore our signature rooms, marble
          bathrooms, and grand corridors
        </p>
      </div>

      <div className='row g-0' style={{ minHeight: '85vh' }}>
        {BANNER_VIDEOS.map((item, index) => {
          const isHovered = hoveredId === item.id;

          return (
            <div
              key={item.id}
              className='col-12 col-lg-4 position-relative overflow-hidden'
              style={{
                minHeight: '350px',
                cursor: 'pointer',
                borderRight:
                  index < 2 ? '1px solid rgba(212, 175, 55, 0.3)' : 'none',
                transition: 'all 0.5s ease',
              }}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => navigate('/select-room')}
            >
              <video
                src={getVideoUrl(item.src)}
                autoPlay
                loop
                muted
                playsInline
                className='w-100 h-100 position-absolute top-0 start-0'
                style={{
                  objectFit: 'cover',
                  transform: isHovered ? 'scale(1.08)' : 'scale(1)',
                  filter: isHovered ? 'brightness(0.95)' : 'brightness(0.65)',
                  transition: 'transform 0.7s ease, filter 0.5s ease',
                }}
              />

              <div
                className='position-absolute bottom-0 start-0 w-100 p-4 p-xl-5 d-flex flex-column justify-content-end'
                style={{
                  height: '60%',
                  background:
                    'linear-gradient(to top, rgba(0, 0, 0, 0.92) 15%, rgba(0, 0, 0, 0.4) 65%, transparent)',
                  zIndex: 5,
                }}
              >
                <span
                  className='fw-bold mb-2 d-block'
                  style={{
                    color: '#f3d06b',
                    letterSpacing: '2px',
                    fontSize: '0.8rem',
                  }}
                >
                  {item.tag}
                </span>

                <h3 className='fw-bold fs-3 mb-2 text-white'>{item.title}</h3>

                <p
                  className='text-light small mb-3'
                  style={{
                    opacity: isHovered ? 0.95 : 0.75,
                    transition: 'opacity 0.3s ease',
                  }}
                >
                  {item.subtitle}
                </p>

                <div className='d-flex align-items-center gap-2 mt-1'>
                  <div
                    style={{
                      width: isHovered ? '45px' : '25px',
                      height: '2px',
                      backgroundColor: '#f3d06b',
                      transition: 'width 0.3s ease',
                    }}
                  />
                  <span
                    className='small fw-semibold text-uppercase'
                    style={{
                      color: '#f3d06b',
                      letterSpacing: '1.5px',
                      fontSize: '0.75rem',
                    }}
                  >
                    Explore Space &#8594;
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default LuxuryBanner;
