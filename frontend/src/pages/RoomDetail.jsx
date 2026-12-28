import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  FaStar,
  FaWifi,
  FaCity,
  FaSpa,
  FaUtensils,
  FaCheckCircle,
  FaSnowflake,
  FaUsers,
} from 'react-icons/fa';
import api from '../api/axios';
import RoomDescription from '../components/RoomDescription';

const BACKEND_URL =
  process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

const formatImgUrl = (path) => {
  if (!path) {
    return 'https://unsplash.com';
  }
  return path.startsWith('http') ? path : `${BACKEND_URL}${path}`;
};

const FALLBACK_OTHER_SUITES = [];

const FACILITY_ADS = [
  {
    id: 'ad-1',
    badge: 'WELLNESS & SPA',
    title: 'The Royal Lotus Spa',
    subtitle: 'Complimentary 30-min wellness session for suite guests',
    description:
      'Rejuvenate with authentic therapies, steam rooms, and private relaxation suites.',
    image:
      'https://images.fresha.com/locations/location-profile-images/3063936/6527670/88e669f3-6bf5-4f7a-a288-a5e59accb1c0-LotusLeafSpa-IN-Karnataka-Bengaluru-BtmLayout-Fresha.jpg?class=venue-gallery-mobile&f_width=1920&f_quality=75',
    highlight: 'Open 7 AM – 10 PM',
  },
  {
    id: 'ad-2',
    badge: 'ROOFTOP POOL',
    title: 'Temperature-Controlled Infinity Pool',
    subtitle: 'Panoramic sunset views with private cabanas',
    description:
      'Unwind above the city skyline with refreshing mocktails and poolside service.',
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRVz4umBwgXZhulskjD9Dm9Lm18G6tHl72mFsKDLYJofg&s=10',
    highlight: 'Heated All Year',
  },
  {
    id: 'ad-3',
    badge: 'FINE DINING',
    title: 'Multi-Cuisine Rooftop Restaurant',
    subtitle: 'Curated local thalis & global gourmet cuisine',
    description:
      'Savor authentic recipes crafted by master chefs, available both in-restaurant and in-room.',
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ4UWYWUw64vZ-cwWB6LV8WdTgYXA-SItdX04cKLdBB_KorcCFhexYmSNI&s=10',
    highlight: '24/7 Room Service',
  },
  {
    id: 'ad-4',
    badge: 'TRAVEL CONCIERGE',
    title: 'Airport Transfers & City Cabs',
    subtitle: 'Punctual chauffeur-driven sedans & city tours',
    description:
      'Seamless airport pickups and local sightseeing packages handled by our travel desk.',
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS2bCmREC_Vri7HsyEi_OlthJ0Dp7D3NelRttMTipvH8c700M5-b8FyfBxy&s=10',
    highlight: '24/7 Fleet Desk',
  },
];

const OtherSuiteSlideshowCard = ({ room, onAddRoom }) => {
  const rawImages =
    room?.images?.length > 0
      ? room.images
      : room?.image
        ? [room.image]
        : ['https://unsplash.com'];

  const images = rawImages.map(formatImgUrl);

  const [slideIndex, setSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (images.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    }, 3000);
    return () => clearInterval(timer);
  }, [images.length, isPaused]);

  return (
    <div className='col-12 col-md-4'>
      <div
        className='card h-100 rounded-4 overflow-hidden clean-card'
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div
          className='position-relative bg-dark place-img-wrapper'
          style={{ height: '195px' }}
        >
          <img
            src={images[slideIndex]}
            alt={room.roomtype}
            className='w-100 h-100 place-img-zoom'
            style={{ objectFit: 'cover' }}
          />
          <span className='badge bg-white text-primary shadow-sm position-absolute top-0 start-0 m-2 rounded-pill'>
            #{room.roomnumber}
          </span>

          {images.length > 1 && (
            <>
              <button
                type='button'
                onClick={() =>
                  setSlideIndex((p) => (p === 0 ? images.length - 1 : p - 1))
                }
                className='btn btn-sm btn-dark bg-opacity-75 text-white position-absolute top-50 start-0 translate-middle-y ms-2 rounded-circle'
                style={{ width: '28px', height: '28px', padding: 0 }}
              >
                ❮
              </button>
              <button
                type='button'
                onClick={() =>
                  setSlideIndex((p) => (p === images.length - 1 ? 0 : p + 1))
                }
                className='btn btn-sm btn-dark bg-opacity-75 text-white position-absolute top-50 end-0 translate-middle-y me-2 rounded-circle'
                style={{ width: '28px', height: '28px', padding: 0 }}
              >
                ❯
              </button>
              <div className='position-absolute bottom-0 start-50 translate-middle-x mb-2 d-flex gap-1'>
                {images.map((_, idx) => (
                  <span
                    key={idx}
                    onClick={() => setSlideIndex(idx)}
                    className='rounded-pill'
                    style={{
                      width: slideIndex === idx ? '18px' : '7px',
                      height: '7px',
                      backgroundColor:
                        slideIndex === idx
                          ? '#0d6efd'
                          : 'rgba(255,255,255,0.75)',
                      cursor: 'pointer',
                    }}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <div className='card-body p-3 d-flex flex-column'>
          <span className='text-primary small fw-bold'>
            Floor {room.floor} • Max {room.capacity || 2} Guests
          </span>
          <h6 className='fw-bold fs-5 text-capitalize mt-1 mb-2'>
            {room.roomtype}
          </h6>
          <div className='mt-auto pt-2 border-top d-flex justify-content-between align-items-center'>
            <div>
              <strong className='fs-5 text-dark'>₹{room.price}</strong>
              <span className='text-muted small'> / night</span>
            </div>
            <button
              type='button'
              onClick={() => onAddRoom(room)}
              className='btn btn-sm btn-outline-primary rounded-pill px-3 fw-semibold'
            >
              + Add Room
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const RoomDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    bookingData = { checkIn: '', checkOut: '', rooms: 1, guests: 2 },
    selectedRooms: initialSelectedRooms = [],
    nights = 1,
  } = location.state || {};

  const [selectedRooms, setSelectedRooms] = useState(initialSelectedRooms);
  const [otherRooms, setOtherRooms] = useState([]);

  useEffect(() => {
    const fetchOtherSuites = async () => {
      try {
        const res = await api.get('/room/getrooms');
        const allRooms = res.data.rooms || [];
        const selectedIds = selectedRooms.map((r) => r._id || r.id);
        const filtered = allRooms
          .filter(
            (r) =>
              r.isavailable !== false && !selectedIds.includes(r._id || r.id)
          )
          .slice(0, 3);
        setOtherRooms(filtered.length > 0 ? filtered : FALLBACK_OTHER_SUITES);
      } catch {
        setOtherRooms(FALLBACK_OTHER_SUITES);
      }
    };
    fetchOtherSuites();
  }, [selectedRooms]);

  const handleAddAnotherSuite = (room) => {
    const exists = selectedRooms.some(
      (r) => (r._id || r.id) === (room._id || room.id)
    );
    if (!exists) setSelectedRooms([...selectedRooms, room]);
  };

  if (!selectedRooms || selectedRooms.length === 0) {
    return (
      <div className='container py-5 text-center'>
        <h4 className='fw-bold mb-3'>No Rooms Selected</h4>
        <button
          onClick={() => navigate('/select-room')}
          className='btn btn-brand-blue rounded-pill px-4 py-2'
        >
          Explore Available Rooms
        </button>
      </div>
    );
  }

  const roomsSubTotal = selectedRooms.reduce(
    (sum, r) => sum + Number(r.price || 0) * nights,
    0
  );
  const gst = Math.round(roomsSubTotal * 0.12);
  const roomGrandTotal = roomsSubTotal + gst;

  const totalSelectedCapacity = selectedRooms.reduce(
    (sum, r) => sum + (parseInt(r.capacity, 10) || 2),
    0
  );

  const overviewImages = selectedRooms
    .flatMap((room) =>
      room.images?.length > 0 ? room.images : room.image ? [room.image] : []
    )
    .map(formatImgUrl)
    .slice(0, 3);

  const validateCapacityAndDates = () => {
    if (!bookingData.checkIn || !bookingData.checkOut) {
      alert('Please select check-in and check-out dates first.');
      return false;
    }
    const requiredGuests = Number(bookingData.guests || 1);
    if (totalSelectedCapacity < requiredGuests) {
      alert(
        `Aapne ${requiredGuests} guests select kiye hain, lekin selected room(s) ki total capacity sirf ${totalSelectedCapacity} guest(s) ki hai. Neeche "Explore More Suites & Rooms" se aur room add karein.`
      );
      return false;
    }
    return true;
  };

  const handleGoToOrderFood = () => {
    if (!validateCapacityAndDates()) return;
    navigate('/order-food', {
      state: {
        bookingData: { ...bookingData, rooms: selectedRooms.length },
        selectedRooms,
        nights,
        roomsSubTotal,
      },
    });
  };

  const handleSkipFoodToBooking = () => {
    if (!validateCapacityAndDates()) return;
    navigate('/booking', {
      state: {
        checkoutData: {
          bookingData: { ...bookingData, rooms: selectedRooms.length },
          selectedRooms,
          selectedFoodItems: [],
          nights,
          roomsSubTotal,
          foodSubTotal: 0,
          subTotal: roomsSubTotal,
          gst,
          grandTotal: roomGrandTotal,
        },
      },
    });
  };

  return (
    <div className='min-vh-100 bg-brand-light pb-5'>
      {/* Header */}
      <div className='bg-white border-bottom py-3 shadow-sm'>
        <div className='container d-flex flex-wrap justify-content-between align-items-center gap-3'>
          <div>
            <span className='badge bg-primary bg-opacity-10 text-primary mb-1'>
              Step 2 of 4 • Room Review
            </span>
            <h4 className='fw-bold mb-0'>Selected Room Details</h4>
          </div>
          <button
            onClick={() => navigate(-1)}
            className='btn btn-outline-primary btn-sm rounded-pill px-4 fw-semibold'
          >
            ← Change Rooms
          </button>
        </div>
      </div>

      <div className='container my-4'>
        <div className='row g-4'>
          {/* Left Column */}
          <div className='col-lg-8'>
            <h5 className='fw-bold mb-3'>
              Selected Rooms ({selectedRooms.length})
            </h5>

            {selectedRooms.map((room) => {
              const id = room._id || room.id;
              const img = formatImgUrl(room.images?.[0] || room.image);

              return (
                <div
                  key={id}
                  className='card rounded-4 overflow-hidden mb-4 clean-card'
                >
                  <div className='row g-0'>
                    <div className='col-md-5 place-img-wrapper'>
                      <img
                        src={img}
                        alt={room.roomtype}
                        className='img-fluid h-100 w-100 place-img-zoom'
                        style={{ objectFit: 'cover', minHeight: '230px' }}
                      />
                    </div>
                    <div className='col-md-7'>
                      <div className='card-body p-4'>
                        <div className='d-flex justify-content-between align-items-start mb-2'>
                          <div>
                            <span className='text-primary small fw-bold'>
                              Room #{room.roomnumber} • Floor {room.floor}
                            </span>
                            <h5 className='fw-bold text-capitalize mb-1'>
                              {room.roomtype || `Room #${room.roomnumber}`}
                            </h5>
                          </div>
                          <span className='badge bg-primary bg-opacity-10 text-primary fs-6 px-3 py-2'>
                            ₹{room.price} / night
                          </span>
                        </div>

                        <p className='text-muted small mt-2'>
                          {room.description ||
                            'Spacious room equipped with modern interiors, plush bedding, attached private bathroom, and 24/7 room service.'}
                        </p>

                        <div className='d-flex flex-wrap gap-2 mt-3'>
                          {room.capacity && (
                            <span className='badge bg-light text-dark border d-inline-flex align-items-center gap-1'>
                              <FaUsers className='text-primary' />
                              Max {room.capacity} Guests
                            </span>
                          )}
                          {room.anemities?.ac && (
                            <span className='badge bg-light text-dark border d-inline-flex align-items-center gap-1'>
                              <FaSnowflake className='text-primary' />
                              Air Conditioning
                            </span>
                          )}
                          {room.anemities?.wifi && (
                            <span className='badge bg-light text-dark border d-inline-flex align-items-center gap-1'>
                              <FaWifi className='text-primary' />
                              High-Speed Wi-Fi
                            </span>
                          )}
                          {room.anemities?.mealplan && (
                            <span className='badge bg-light text-dark border text-capitalize'>
                              Plan: {room.anemities.mealplan}
                            </span>
                          )}
                          {room.anemities?.balconeyview && (
                            <span className='badge bg-light text-dark border'>
                              Private Balcony
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* HOTEL OVERVIEW CARD */}
            <div className='card rounded-4 p-4 mb-4 clean-card'>
              <h5 className='fw-bold mb-3'>Hotel Overview</h5>

              {overviewImages.length > 0 && (
                <div className='row g-3 mb-3'>
                  {overviewImages.map((photoUrl, idx) => (
                    <div className='col-12 col-sm-4' key={idx}>
                      <div
                        className='rounded-4 overflow-hidden place-img-wrapper'
                        style={{ height: '145px' }}
                      >
                        <img
                          src={photoUrl}
                          alt={`Suite Overview ${idx + 1}`}
                          className='w-100 h-100 place-img-zoom'
                          style={{ objectFit: 'cover' }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <h5 className='fw-bold text-dark mb-1'>
                RoyalStay Palace Luxury
              </h5>
              <div className='d-flex align-items-center gap-2 mb-3'>
                <div className='d-flex align-items-center gap-1 text-warning'>
                  {[...Array(5)].map((_, i) => (
                    <FaStar key={i} />
                  ))}
                </div>
                <span className='text-muted small fw-medium'>
                  5 Star Luxury
                </span>
              </div>

              <div className='d-flex flex-wrap gap-2'>
                <span className='badge bg-light text-secondary border-0 rounded-pill px-3 py-2 fw-semibold d-inline-flex align-items-center gap-2'>
                  <FaWifi className='text-secondary' />
                  <span style={{ fontSize: '0.82rem' }}>Free WiFi</span>
                </span>
                <span className='badge bg-light text-secondary border-0 rounded-pill px-3 py-2 fw-semibold d-inline-flex align-items-center gap-2'>
                  <FaCity className='text-secondary' />
                  <span style={{ fontSize: '0.82rem' }}>City View</span>
                </span>
                <span className='badge bg-light text-secondary border-0 rounded-pill px-3 py-2 fw-semibold d-inline-flex align-items-center gap-2'>
                  <FaSpa className='text-secondary' />
                  <span style={{ fontSize: '0.82rem' }}>Spa</span>
                </span>
              </div>
            </div>

            <RoomDescription maxLength={150} />
          </div>

          {/* Right Column: Booking Summary */}
          <div className='col-lg-4'>
            <div
              className='card rounded-4 p-4 sticky-top clean-card'
              style={{ top: '95px', zIndex: 1 }}
            >
              <h5 className='fw-bold border-bottom pb-3 mb-3'>
                Booking Summary
              </h5>

              <div className='small text-muted mb-3 bg-light p-3 rounded-3'>
                <div className='d-flex justify-content-between mb-1'>
                  <span>Check-in:</span>
                  <strong className='text-dark'>
                    {bookingData.checkIn || 'N/A'}
                  </strong>
                </div>
                <div className='d-flex justify-content-between mb-1'>
                  <span>Check-out:</span>
                  <strong className='text-dark'>
                    {bookingData.checkOut || 'N/A'}
                  </strong>
                </div>
                <div className='d-flex justify-content-between mb-1'>
                  <span>Duration & Guests:</span>
                  <strong className='text-dark'>
                    {nights} Night(s) • {bookingData.guests} Guest(s)
                  </strong>
                </div>
                <div className='d-flex justify-content-between'>
                  <span>Room Capacity:</span>
                  <strong
                    className={
                      totalSelectedCapacity < Number(bookingData.guests || 1)
                        ? 'text-danger'
                        : 'text-success'
                    }
                  >
                    {totalSelectedCapacity} / {bookingData.guests} Guests
                  </strong>
                </div>
              </div>

              {selectedRooms.map((r) => (
                <div
                  key={r._id || r.id}
                  className='d-flex justify-content-between small mb-2'
                >
                  <span className='text-capitalize'>
                    {r.roomtype} (#{r.roomnumber}) × {nights}N
                  </span>
                  <strong>₹{r.price * nights}</strong>
                </div>
              ))}

              <hr />

              <div className='d-flex justify-content-between small mb-1'>
                <span className='text-muted'>Rooms Subtotal</span>
                <span>₹{roomsSubTotal}</span>
              </div>
              <div className='d-flex justify-content-between small mb-3'>
                <span className='text-muted'>GST (12%)</span>
                <span>₹{gst}</span>
              </div>

              <div className='d-flex justify-content-between align-items-center bg-primary bg-opacity-10 p-3 rounded-3 mb-3'>
                <strong className='text-dark'>Room Total</strong>
                <strong className='fs-4 text-primary'>₹{roomGrandTotal}</strong>
              </div>

              <button
                onClick={handleGoToOrderFood}
                className='btn btn-brand-blue w-100 py-3 rounded-pill mb-2 d-flex align-items-center justify-content-center gap-2'
              >
                <FaUtensils />
                <span>Order Food & Meals →</span>
              </button>

              <button
                onClick={handleSkipFoodToBooking}
                className='btn btn-outline-primary w-100 py-2 rounded-pill small fw-semibold'
              >
                Skip Food & Proceed to Guest Details
              </button>
            </div>
          </div>
        </div>

        {/* Other Rooms Slideshow */}
        <div className='mt-5 pt-4 border-top'>
          <div className='d-flex justify-content-between align-items-center mb-3'>
            <div>
              <h4 className='fw-bold mb-0'>Explore More Suites & Rooms</h4>
              <p className='text-muted small mb-0'>
                Add more rooms to your reservation
              </p>
            </div>
          </div>

          <div className='row g-4'>
            {otherRooms.map((room) => (
              <OtherSuiteSlideshowCard
                key={room._id || room.id}
                room={room}
                onAddRoom={handleAddAnotherSuite}
              />
            ))}
          </div>
        </div>

        {/* Static Facility Promo Cards */}
        <div className='mt-5 pt-4 border-top'>
          <div className='mb-4'>
            <h4 className='fw-bold mb-1'>Included Hotel Facilities & Perks</h4>
            <p className='text-muted small mb-0'>
              Complimentary access to our top-rated amenities during your stay
            </p>
          </div>

          <div className='row g-4'>
            {FACILITY_ADS.map((ad) => (
              <div className='col-12 col-md-6' key={ad.id}>
                <div className='card h-100 rounded-4 overflow-hidden clean-card'>
                  <div className='row g-0 h-100'>
                    <div className='col-sm-5 place-img-wrapper'>
                      <img
                        src={ad.image}
                        alt={ad.title}
                        className='w-100 h-100 place-img-zoom'
                        style={{ objectFit: 'cover', minHeight: '200px' }}
                      />
                    </div>
                    <div className='col-sm-7 d-flex flex-column justify-content-between p-4'>
                      <div>
                        <span className='badge bg-primary bg-opacity-10 text-primary mb-2'>
                          {ad.badge}
                        </span>
                        <h5 className='fw-bold mb-1'>{ad.title}</h5>
                        <p className='small text-dark fw-semibold mb-2'>
                          {ad.subtitle}
                        </p>
                        <p className='small text-muted mb-0'>
                          {ad.description}
                        </p>
                      </div>
                      <div className='pt-3 mt-3 border-top d-flex justify-content-between align-items-center'>
                        <span className='small text-primary fw-semibold d-flex align-items-center gap-1'>
                          <FaCheckCircle />
                          {ad.highlight}
                        </span>
                        <span className='badge bg-light text-dark border'>
                          Included
                        </span>
                      </div>
                    </div>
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

export default RoomDetails;
