import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import LuxuryBanner from '../components/LuxuryBanner';
import AboutUsSection from '../components/AboutUsSection';
import HeroSection from '../components/HeroSection';

const LuxuryRoomCard = ({ room, onBook }) => {
  const [showSlideshow, setShowSlideshow] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  const images = room?.images || [];
  const hasVideo = Boolean(room?.video);
  const isShowingPhotos = showSlideshow || !hasVideo;

  const handlePrevSlide = (e) => {
    e.stopPropagation();
    setCurrentSlide((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextSlide = (e) => {
    e.stopPropagation();
    setCurrentSlide((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handleBackToVideo = (e) => {
    e.stopPropagation();
    setShowSlideshow(false);
    setCurrentSlide(0);
  };

  const BackUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

  return (
    <div className='col-12 col-md-6 col-lg-4'>
      <div className='card h-100 rounded-4 overflow-hidden clean-card'>
        <div
          className='position-relative overflow-hidden bg-dark'
          style={{ height: '240px', cursor: 'pointer' }}
          onClick={() => {
            if (!isShowingPhotos && images.length > 0) {
              setShowSlideshow(true);
            }
          }}
        >
          {!isShowingPhotos ? (
            <>
              <video
                src={`${BackUrl}${room.video}`}
                autoPlay
                loop
                muted
                playsInline
                className='w-100 h-100'
                style={{ objectFit: 'cover' }}
              />
              <div
                className='position-absolute bottom-0 start-0 w-100 px-3 py-2 d-flex justify-content-between align-items-center'
                style={{
                  background: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
                }}
              >
                <span className='text-white small fw-semibold d-flex align-items-center gap-1'>
                  <span
                    className='bg-primary rounded-circle d-inline-block'
                    style={{ width: '8px', height: '8px' }}
                  ></span>
                  Room Tour
                </span>
                <span className='badge bg-white text-dark rounded-pill px-3 py-1 fw-semibold'>
                  <i className='bi bi-images me-1 text-primary'></i>
                  {images.length} Photos
                </span>
              </div>
            </>
          ) : (
            <>
              {images.length > 0 && (
                <img
                  src={images[currentSlide]}
                  alt={`${room.roomtype} - Photo ${currentSlide + 1}`}
                  className='w-100 h-100'
                  style={{ objectFit: 'cover' }}
                />
              )}

              {hasVideo && (
                <button
                  type='button'
                  onClick={handleBackToVideo}
                  className='btn btn-sm btn-primary position-absolute top-0 start-0 m-2 rounded-pill px-3'
                >
                  <i className='bi bi-play-circle-fill me-1'></i>
                  Video
                </button>
              )}

              {images.length > 1 && (
                <>
                  <button
                    type='button'
                    onClick={handlePrevSlide}
                    className='btn btn-sm btn-dark bg-opacity-75 text-white position-absolute top-50 start-0 translate-middle-y ms-2 rounded-circle'
                    style={{ width: '30px', height: '30px' }}
                  >
                    ❮
                  </button>
                  <button
                    type='button'
                    onClick={handleNextSlide}
                    className='btn btn-sm btn-dark bg-opacity-75 text-white position-absolute top-50 end-0 translate-middle-y me-2 rounded-circle'
                    style={{ width: '30px', height: '30px' }}
                  >
                    ❯
                  </button>
                </>
              )}
            </>
          )}

          <div className='position-absolute top-0 end-0 m-2'>
            <span className='badge bg-white text-dark shadow-sm px-3 py-1 rounded-pill fw-semibold'>
              Floor {room.floor}
            </span>
          </div>
        </div>

        <div className='card-body p-3 d-flex flex-column'>
          <div className='d-flex justify-content-between align-items-start mb-1'>
            <div>
              <span className='text-primary fw-bold small'>
                Suite #{room.roomnumber}
              </span>
              <h5 className='card-title fw-bold text-dark fs-5 mb-0 text-capitalize'>
                {room.title || room.roomtype}
              </h5>
            </div>
            <div className='text-end'>
              <span className='fw-bold fs-5 text-dark'>₹{room.price}</span>
              <span className='d-block text-muted small'>per night</span>
            </div>
          </div>

          <hr className='my-2 opacity-10' />

          <div className='mb-3 d-flex flex-wrap gap-1'>
            <span className='badge bg-light text-dark border rounded-pill px-2 py-1 fw-medium'>
              <i className='bi bi-people-fill me-1 text-primary'></i>
              Max {room.capacity} Guests
            </span>
            {room.anemities?.mealplan && (
              <span className='badge bg-light text-dark border rounded-pill px-2 py-1 fw-medium text-capitalize'>
                <i className='bi bi-cup-hot-fill me-1 text-primary'></i>
                {room.anemities.mealplan}
              </span>
            )}
            {(room.anemities?.wifi || room.wifi) && (
              <span className='badge bg-light text-dark border rounded-pill px-2 py-1 fw-medium'>
                <i className='bi bi-wifi me-1 text-primary'></i>
                Wi-Fi
              </span>
            )}
            {room.anemities?.balconeyview && (
              <span className='badge bg-light text-dark border rounded-pill px-2 py-1 fw-medium'>
                <i className='bi bi-sunrise-fill me-1 text-primary'></i>
                Balcony
              </span>
            )}
          </div>

          <button
            type='button'
            onClick={() => onBook(room)}
            className='btn btn-brand-blue mt-auto w-100 py-2 fw-semibold rounded-pill'
          >
            Book Now →
          </button>
        </div>
      </div>
    </div>
  );
};
const HomePage = () => {
  const [bookingData, setBookingData] = useState({
    checkIn: '',
    checkOut: '',
    rooms: 1,
    guests: 2,
  });
  const [rooms, setRooms] = useState([]);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [activePill, setActivePill] = useState('All Stays');
  const navigate = useNavigate();

  const DEAL_GRADIENTS = [
    'linear-gradient(135deg, #2563eb 0%, #60a5fa 100%)',
    'linear-gradient(135deg, #b45309 0%, #f59e0b 100%)',
    'linear-gradient(135deg, #1e293b 0%, #475569 100%)',
    'linear-gradient(135deg, #0f766e 0%, #2dd4bf 100%)',
  ];
  const [cmsData, setCmsData] = useState({
    hero: {
      videoUrl: '',
      title: '',
      subtitle: '',
      defaultGuests: 2,
      minGuests: 1,
      maxGuests: 10,
    },
    deals: [],
    videos: [],
    places: [],
    reviews: [],
  });

  const handleInputChange = (e) => {
    setBookingData({ ...bookingData, [e.target.name]: e.target.value });
  };

  const updateCount = (field, data) => {
    setBookingData((prev) => {
      const newValue = prev[field] + data;
      if (field === 'guests') {
        const minG = Math.max(1, Number(cmsData.hero?.minGuests || 1));
        const maxG = Math.max(minG, Number(cmsData.hero?.maxGuests || 10));
        if (newValue < minG || newValue > maxG) return prev;
        return { ...prev, guests: newValue };
      }
      if (newValue < 1) return prev;
      return { ...prev, [field]: newValue };
    });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    navigate('/select-room', { state: { bookingData } });
  };

  const handleBookRoom = (room) => {
    navigate('/select-room', { state: { bookingData, selectedRoom: room } });
  };

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const response = await api('/room/getrooms');
        const availableOnly = (response.data.rooms || []).filter(
          (r) => r.isavailable !== false
        );
        setRooms(availableOnly.slice(0, 6));
      } catch (error) {
        console.error('Error fetching rooms:', error);
      }
    };

    const applyCmsData = (parsed) => {
      const minG = Math.max(1, Number(parsed?.hero?.minGuests || 1));
      const maxG = Math.max(minG, Number(parsed?.hero?.maxGuests || 10));
      const defG = Math.min(
        maxG,
        Math.max(minG, Number(parsed?.hero?.defaultGuests || 2))
      );

      const heroConfig = {
        videoUrl: parsed?.hero?.videoUrl || '',
        title: parsed?.hero?.title || '',
        subtitle: parsed?.hero?.subtitle || '',
        defaultGuests: defG,
        minGuests: minG,
        maxGuests: maxG,
      };

      setCmsData({
        hero: heroConfig,
        deals: parsed?.deals || [],
        videos: parsed?.videos || [],
        places: parsed?.places || [],
        reviews: parsed?.reviews || [],
      });

      setBookingData((prev) => ({
        ...prev,
        guests: defG,
      }));
    };

    const loadCmsContent = async () => {
      try {
        const res = await api.get('/homepage/content');
        if (res.data) {
          applyCmsData(res.data);
          return;
        }
      } catch (e) {
        console.error('Error loading CMS content from DB:', e);
      }
      const saved = localStorage.getItem('royalstay_home_content');
      if (saved) applyCmsData(JSON.parse(saved));
    };

    fetchRooms();
    loadCmsContent();
  }, []);

  return (
    <div className='bg-brand-light'>
      <HeroSection
        bookingData={bookingData}
        handleInputChange={handleInputChange}
        updateCount={updateCount}
        handleSearch={handleSearch}
        customHero={cmsData.hero}
      />

      {cmsData.deals.length > 0 && (
        <section className='py-5'>
          <div className='container'>
            <div className='d-flex justify-content-between align-items-center mb-4'>
              <h3 className='fw-bold mb-0'>Exclusive Stay Deals</h3>
              <button
                onClick={() => navigate('/select-room')}
                className='btn btn-link text-primary fw-semibold text-decoration-none p-0'
              >
                View All →
              </button>
            </div>

            <div className='row g-3'>
              {cmsData.deals.map((deal, index) => (
                <div className='col-12 col-sm-6 col-lg-3' key={deal.id}>
                  <div
                    className='card border-0 rounded-4 overflow-hidden text-white position-relative shadow-sm'
                    style={{
                      height: '195px',
                      background: DEAL_GRADIENTS[index % DEAL_GRADIENTS.length],
                    }}
                  >
                    <img
                      src={deal.image}
                      alt={deal.title}
                      className='position-absolute top-0 start-0 w-100 h-100'
                      style={{ objectFit: 'cover', opacity: 0.45 }}
                    />
                    <div className='card-body position-relative d-flex flex-column justify-content-between p-4'>
                      <div>
                        <h5 className='fw-bolder mb-1'>{deal.title}</h5>
                        <p className='small mb-0 opacity-90'>{deal.subtitle}</p>
                      </div>
                      <div>
                        <button
                          onClick={() => navigate('/select-room')}
                          className='btn btn-light btn-sm fw-bold rounded-3 px-3 py-1 text-dark shadow-sm'
                        >
                          Book Now
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id='rooms' className='py-4'>
        <div className='container'>
          <div className='d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2'>
            <h3 className='fw-bold mb-0'>Popular Hotels & Suites</h3>
            <button
              onClick={() => navigate('/select-room')}
              className='btn btn-link text-primary fw-semibold text-decoration-none p-0'
            >
              View all →
            </button>
          </div>

          <div className='d-flex flex-wrap gap-2 mb-4'>
            {[
              'All Stays',
              'Villas',
              'Resort',
              'Deluxe Suites',
              'Executive',
            ].map((pill) => (
              <button
                key={pill}
                onClick={() => setActivePill(pill)}
                className={`btn btn-sm rounded-pill px-4 py-2 fw-semibold ${
                  activePill === pill
                    ? 'btn-brand-blue'
                    : 'bg-white text-dark border'
                }`}
              >
                {pill}
              </button>
            ))}
          </div>

          <div className='row g-4'>
            {rooms.map((room) => (
              <LuxuryRoomCard
                key={room._id}
                room={room}
                onBook={handleBookRoom}
              />
            ))}
          </div>
        </div>
      </section>

      <AboutUsSection />

      {cmsData.videos.length > 0 && (
        <section id='experience-videos' className='py-5 bg-white border-top'>
          <div className='container'>
            <div className='d-flex justify-content-between align-items-center mb-4'>
              <div>
                <h3 className='fw-bold mb-1'>Experience RoyalStay</h3>
                <p className='text-muted small mb-0'>
                  Take a closer look at our rooms, pool, and dining spaces
                </p>
              </div>
            </div>

            <div className='row g-3'>
              {cmsData.videos.map((video) => (
                <div className='col-12 col-md-4' key={video.id}>
                  <div className='card border-0 shadow-sm rounded-4 overflow-hidden position-relative h-100'>
                    <video
                      key={video.src}
                      src={video.src}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className='w-100 d-block'
                      style={{ height: '280px', objectFit: 'cover' }}
                    />

                    <div
                      className='position-absolute bottom-0 start-0 w-100 p-3 text-white'
                      style={{
                        background:
                          'linear-gradient(transparent, rgba(0, 0, 0, 0.8))',
                      }}
                    >
                      <h5 className='fw-bold mb-1'>{video.title}</h5>
                      <p className='small text-light mb-0 opacity-75'>
                        {video.subtitle}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {cmsData.places.length > 0 && (
        <section id='nearby-places' className='py-5'>
          <div className='container'>
            <div className='mb-4'>
              <h3 className='fw-bold mb-1'>Famous Places Nearby</h3>
              <p className='text-muted small mb-0'>
                Discover iconic landmarks just minutes away from RoyalStay
              </p>
            </div>

            <div className='row g-3'>
              {cmsData.places.map((place) => (
                <div className='col-12 col-sm-6 col-lg-3' key={place.id}>
                  <div className='card h-100 rounded-4 overflow-hidden clean-card'>
                    <div
                      className='position-relative place-img-wrapper'
                      style={{ height: '180px' }}
                    >
                      <img
                        src={place.image}
                        alt={place.name}
                        className='w-100 h-100 place-img-zoom'
                        style={{ objectFit: 'cover' }}
                      />
                      <span className='badge bg-white text-dark shadow-sm position-absolute top-0 end-0 m-2 px-2 py-1 rounded-pill'>
                        <i className='bi bi-geo-alt-fill text-primary me-1'></i>
                        {place.distance}
                      </span>
                    </div>
                    <div className='card-body p-3 d-flex flex-column'>
                      <span className='text-primary fw-bold small text-uppercase mb-1'>
                        {place.category}
                      </span>
                      <h6 className='fw-bold text-dark fs-5 mb-1'>
                        {place.name}
                      </h6>
                      <p className='text-muted small mb-0'>
                        {place.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <LuxuryBanner />
      {cmsData.reviews.length > 0 && (
        <section id='reviews' className='py-5 bg-white border-top'>
          <div className='container'>
            <div className='d-flex justify-content-between align-items-end mb-4 gap-2'>
              <div>
                <h3 className='fw-bold mb-1'>What Our Guests Say</h3>
                <p className='text-muted small mb-0'>
                  Rated 4.9/5 by over 1,200+ happy travelers
                </p>
              </div>

              {cmsData.reviews.length > 3 && (
                <button
                  type='button'
                  className='btn btn-outline-primary btn-sm rounded-pill px-3 fw-semibold flex-shrink-0'
                  onClick={() => setShowAllReviews(true)}
                >
                  View All <i className='bi bi-arrow-right ms-1'></i>
                </button>
              )}
            </div>

            <div className='row g-3 flex-nowrap flex-md-wrap overflow-auto pb-2 reviews-scroll-row'>
              {cmsData.reviews.slice(0, 3).map((review, idx) => (
                <div
                  className='col-11 col-sm-9 col-md-4 flex-shrink-0 flex-md-shrink-1 reviews-scroll-item'
                  key={`${review.id}-${idx}`}
                >
                  <div className='card h-100 rounded-4 p-4 clean-card'>
                    <div className='d-flex justify-content-between align-items-center mb-3'>
                      <div className='text-warning'>
                        {[...Array(review.rating)].map((_, i) => (
                          <i key={i} className='bi bi-star-fill me-1'></i>
                        ))}
                      </div>
                      <span className='badge bg-primary bg-opacity-10 text-primary rounded-pill small'>
                        {review.stayType}
                      </span>
                    </div>

                    <p className='text-secondary small mb-3'>
                      "{review.comment}"
                    </p>

                    <div className='mt-auto d-flex align-items-center gap-2 pt-3 border-top'>
                      <div
                        className='rounded-circle bg-primary text-white fw-bold d-flex align-items-center justify-content-center'
                        style={{ width: '38px', height: '38px' }}
                      >
                        {review.name.charAt(0)}
                      </div>
                      <div>
                        <h6 className='fw-bold text-dark mb-0 small'>
                          {review.name}
                        </h6>
                        <span
                          className='text-muted'
                          style={{ fontSize: '0.75rem' }}
                        >
                          <i className='bi bi-patch-check-fill text-primary me-1'></i>
                          Verified Guest • {review.location}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {showAllReviews && (
            <>
              <div
                className='modal-backdrop fade show'
                style={{ zIndex: 1050 }}
                onClick={() => setShowAllReviews(false)}
              ></div>

              <div
                className='modal fade show d-block'
                tabIndex='-1'
                role='dialog'
                style={{ zIndex: 1055 }}
                onClick={() => setShowAllReviews(false)}
              >
                <div
                  className='modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable'
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className='modal-content rounded-4 border-0 shadow-lg'>
                    <div className='modal-header border-bottom px-4 py-3'>
                      <div>
                        <h5 className='modal-title fw-bold mb-0'>
                          All Guest Reviews ({cmsData.reviews.length})
                        </h5>
                        <small className='text-muted'>
                          Rated 4.9/5 by over 1,200+ happy travelers
                        </small>
                      </div>
                      <button
                        type='button'
                        className='btn-close'
                        aria-label='Close'
                        onClick={() => setShowAllReviews(false)}
                      ></button>
                    </div>

                    <div className='modal-body p-4 bg-light'>
                      <div className='row g-3'>
                        {cmsData.reviews.map((review, idx) => (
                          <div
                            className='col-12 col-md-6'
                            key={`${review.id}-${idx}`}
                          >
                            <div className='card h-100 rounded-4 p-4 border-0 shadow-sm'>
                              <div className='d-flex justify-content-between align-items-center mb-3'>
                                <div className='text-warning'>
                                  {[...Array(review.rating)].map((_, i) => (
                                    <i
                                      key={i}
                                      className='bi bi-star-fill me-1'
                                    ></i>
                                  ))}
                                </div>
                                <span className='badge bg-primary bg-opacity-10 text-primary rounded-pill small'>
                                  {review.stayType}
                                </span>
                              </div>

                              <p className='text-secondary small mb-3'>
                                "{review.comment}"
                              </p>

                              <div className='mt-auto d-flex align-items-center gap-2 pt-3 border-top'>
                                <div
                                  className='rounded-circle bg-primary text-white fw-bold d-flex align-items-center justify-content-center'
                                  style={{ width: '38px', height: '38px' }}
                                >
                                  {review.name.charAt(0)}
                                </div>
                                <div>
                                  <h6 className='fw-bold text-dark mb-0 small'>
                                    {review.name}
                                  </h6>
                                  <span
                                    className='text-muted'
                                    style={{ fontSize: '0.75rem' }}
                                  >
                                    <i className='bi bi-patch-check-fill text-primary me-1'></i>
                                    Verified Guest • {review.location}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className='modal-footer border-top px-4 py-2'>
                      <button
                        type='button'
                        className='btn btn-secondary btn-sm rounded-pill px-4'
                        onClick={() => setShowAllReviews(false)}
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
};

export default HomePage;
