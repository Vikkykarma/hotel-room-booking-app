import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { useLocation, useNavigate } from 'react-router-dom';

const SelectRoomMedia = ({ room, onQuickView }) => {
  const BackUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';
  const images =
    room?.images?.length > 0
      ? room.images
      : room?.image
        ? [room.image]
        : ['https://placeholder.com'];

  const hasVideo = Boolean(room?.video);
  const [activeTab, setActiveTab] = useState(hasVideo ? 'video' : 'image');
  const [currentSlide, setCurrentSlide] = useState(0);

  const handlePrev = (e) => {
    e.stopPropagation();
    setCurrentSlide((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setCurrentSlide((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div
      className='col-md-5 position-relative bg-dark overflow-hidden'
      style={{ minHeight: '280px' }}
    >
      {activeTab === 'video' && hasVideo ? (
        <video
          src={`${BackUrl}${room.video}`}
          autoPlay
          loop
          muted
          playsInline
          className='position-absolute top-0 start-0 w-100 h-100'
          style={{ objectFit: 'cover' }}
        />
      ) : (
        <>
          <img
            src={images[currentSlide]}
            alt={`${room.roomtype || 'Room'} - ${currentSlide + 1}`}
            className='position-absolute top-0 start-0 w-100 h-100'
            style={{ objectFit: 'cover' }}
          />

          {images.length > 1 && (
            <>
              <button
                type='button'
                onClick={handlePrev}
                className='btn btn-sm btn-dark bg-opacity-75 text-white position-absolute top-50 start-0 translate-middle-y ms-2 rounded-circle'
                style={{ width: '28px', height: '28px', zIndex: 3 }}
              >
                ❮
              </button>
              <button
                type='button'
                onClick={handleNext}
                className='btn btn-sm btn-dark bg-opacity-75 text-white position-absolute top-50 end-0 translate-middle-y me-2 rounded-circle'
                style={{ width: '28px', height: '28px', zIndex: 3 }}
              >
                ❯
              </button>

              <span
                className='badge bg-dark bg-opacity-75 text-white position-absolute top-0 end-0 m-2 rounded-pill'
                style={{ fontSize: '0.7rem', zIndex: 3 }}
              >
                {currentSlide + 1} / {images.length}
              </span>
            </>
          )}
        </>
      )}

      {room.roomnumber !== undefined && (
        <span
          className='badge bg-white text-primary shadow-sm position-absolute top-0 start-0 m-2 rounded-pill px-3'
          style={{ zIndex: 3 }}
        >
          #{room.roomnumber}
        </span>
      )}

      <button
        type='button'
        onClick={(e) => {
          e.stopPropagation();
          onQuickView(room);
        }}
        title='View All Photos'
        className='btn btn-sm btn-light text-primary shadow-sm rounded-circle position-absolute bottom-0 end-0 m-2 d-flex align-items-center justify-content-center'
        style={{ width: '30px', height: '30px', zIndex: 5 }}
      >
        <i
          className='bi bi-arrows-fullscreen'
          style={{ fontSize: '0.72rem' }}
        ></i>
      </button>

      <div
        className='position-absolute bottom-0 start-0 w-100 p-2 d-flex justify-content-start ps-3 gap-2'
        style={{
          background: 'linear-gradient(transparent, rgba(0, 0, 0, 0.85))',
          zIndex: 4,
        }}
      >
        {hasVideo && (
          <button
            type='button'
            onClick={() => setActiveTab('video')}
            className={`btn btn-sm rounded-pill px-3 py-1 fw-semibold ${
              activeTab === 'video'
                ? 'btn-primary'
                : 'btn-dark bg-opacity-75 text-white'
            }`}
            style={{ fontSize: '0.72rem' }}
          >
            <i className='bi bi-play-circle-fill me-1'></i> Video
          </button>
        )}

        <button
          type='button'
          onClick={() => setActiveTab('image')}
          className={`btn btn-sm rounded-pill px-3 py-1 fw-semibold ${
            activeTab === 'image' || !hasVideo
              ? 'btn-primary'
              : 'btn-dark bg-opacity-75 text-white'
          }`}
          style={{ fontSize: '0.72rem' }}
        >
          <i className='bi bi-images me-1'></i> Photos ({images.length})
        </button>
      </div>
    </div>
  );
};

const QuickViewModal = ({ room, isSelected, onClose, onToggleSelect }) => {
  const BackUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';
  const images =
    room?.images?.length > 0
      ? room.images
      : room?.image
        ? [room.image]
        : ['https://placeholder.com'];

  const hasVideo = Boolean(room?.video);
  const [modalSlide, setModalSlide] = useState(0);
  const [showVideo, setShowVideo] = useState(false);

  useEffect(() => {
    setModalSlide(0);
    setShowVideo(false);
  }, [room]);

  if (!room) return null;

  const isBooked = room.isavailable === false;

  return (
    <div
      className='position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3'
      style={{
        backgroundColor: 'rgba(15, 23, 42, 0.75)',
        backdropFilter: 'blur(6px)',
        zIndex: 1050,
      }}
      onClick={onClose}
    >
      <div
        className='card bg-white text-dark rounded-4 overflow-hidden shadow-lg border-0'
        style={{
          maxWidth: '800px',
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className='position-relative bg-dark' style={{ height: '360px' }}>
          {showVideo && hasVideo ? (
            <video
              src={`${BackUrl}${room.video}`}
              autoPlay
              loop
              muted
              controls
              playsInline
              className='w-100 h-100'
              style={{ objectFit: 'cover' }}
            />
          ) : (
            <img
              src={images[modalSlide]}
              alt={`${room.roomtype} - ${modalSlide + 1}`}
              className='w-100 h-100'
              style={{ objectFit: 'cover' }}
            />
          )}

          <button
            type='button'
            onClick={onClose}
            className='btn btn-sm btn-light rounded-circle position-absolute top-0 end-0 m-3 shadow'
            style={{ width: '34px', height: '34px', zIndex: 10 }}
          >
            ✕
          </button>

          {images.length > 1 && (
            <>
              <button
                type='button'
                onClick={() => {
                  setShowVideo(false);
                  setModalSlide((p) => (p === 0 ? images.length - 1 : p - 1));
                }}
                className='btn btn-light position-absolute top-50 start-0 translate-middle-y ms-3 rounded-circle shadow'
                style={{ width: '38px', height: '38px', zIndex: 10 }}
              >
                ❮
              </button>
              <button
                type='button'
                onClick={() => {
                  setShowVideo(false);
                  setModalSlide((p) => (p === images.length - 1 ? 0 : p + 1));
                }}
                className='btn btn-light position-absolute top-50 end-0 translate-middle-y me-3 rounded-circle shadow'
                style={{ width: '38px', height: '38px', zIndex: 10 }}
              >
                ❯
              </button>
            </>
          )}
        </div>

        <div className='px-4 py-3 d-flex align-items-center gap-2 overflow-x-auto bg-light border-bottom'>
          {hasVideo && (
            <button
              type='button'
              onClick={() => setShowVideo(true)}
              className={`btn btn-sm rounded-3 flex-shrink-0 ${
                showVideo ? 'btn-primary' : 'btn-outline-secondary bg-white'
              }`}
              style={{ width: '76px', height: '54px' }}
            >
              <i className='bi bi-play-circle-fill d-block'></i>
              <span style={{ fontSize: '0.65rem' }}>Video</span>
            </button>
          )}
          {images.map((imgUrl, idx) => (
            <img
              key={idx}
              src={imgUrl}
              alt={`Thumb ${idx + 1}`}
              onClick={() => {
                setShowVideo(false);
                setModalSlide(idx);
              }}
              className='rounded-3 flex-shrink-0'
              style={{
                width: '76px',
                height: '54px',
                objectFit: 'cover',
                cursor: 'pointer',
                border:
                  !showVideo && modalSlide === idx
                    ? '2px solid #0d6efd'
                    : '2px solid transparent',
              }}
            />
          ))}
        </div>

        <div className='p-4'>
          <div className='d-flex justify-content-between align-items-center mb-2'>
            <div>
              <span className='text-primary small fw-bold'>
                Room #{room.roomnumber} • Floor {room.floor}
              </span>
              <h4 className='fw-bold text-capitalize mb-0'>{room.roomtype}</h4>
            </div>
            <span className='fs-4 text-primary fw-bold'>
              ₹{room.price} / night
            </span>
          </div>
          <p className='text-muted small mb-3'>{room.description}</p>
          <div className='d-flex justify-content-end gap-2'>
            <button
              onClick={onClose}
              className='btn btn-outline-secondary btn-sm rounded-pill px-4'
            >
              Close
            </button>
            <button
              disabled={isBooked}
              onClick={() => {
                onToggleSelect(room._id || room.id);
                onClose();
              }}
              className='btn btn-brand-blue btn-sm rounded-pill px-4'
            >
              {isSelected ? 'Remove Selection' : 'Select Room'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const SelectRoom = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const initialBookingData = location.state?.bookingData || {
    checkIn: '',
    checkOut: '',
    rooms: 1,
    guests: 2,
  };

  const preSelectedRoom = location.state?.selectedRoom;
  const initialSelectedIds = preSelectedRoom
    ? [preSelectedRoom._id || preSelectedRoom.id]
    : [];

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState(initialSelectedIds);
  const [filter, setFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('DEFAULT');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [quickViewRoom, setQuickViewRoom] = useState(null);
  const [search, setSearch] = useState(initialBookingData);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    api
      .get('/room/getrooms')
      .then((res) => setRooms(res.data.rooms || []))
      .catch((err) => console.log(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSearchChange = (e) => {
    const { name, value } = e.target;
    if (name === 'checkIn' && value < today) {
      alert('Past dates cannot be selected.');
      return;
    }
    setSearch((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === 'checkIn' && updated.checkOut && value >= updated.checkOut) {
        updated.checkOut = '';
      }
      return updated;
    });
  };

  const nights =
    search.checkIn && search.checkOut
      ? Math.max(
          1,
          Math.ceil(
            (new Date(search.checkOut) - new Date(search.checkIn)) / 86400000
          )
        )
      : 1;

  const toggleRoom = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const types = [
    'ALL',
    ...new Set(rooms.map((r) => r.roomtype).filter(Boolean)),
  ];

  const processedRooms = rooms
    .filter((r) => r.isavailable !== false)
    .filter((r) => (filter === 'ALL' ? true : r.roomtype === filter))
    .sort((a, b) => {
      if (sortBy === 'LOW_TO_HIGH') return Number(a.price) - Number(b.price);
      if (sortBy === 'HIGH_TO_LOW') return Number(b.price) - Number(a.price);
      return 0;
    });

  const selectedRooms = rooms.filter((r) =>
    selectedIds.includes(r._id || r.id)
  );

  const totalSelectedCapacity = selectedRooms.reduce(
    (sum, r) => sum + (parseInt(r.capacity, 10) || 2),
    0
  );

  const estimatedTotal = selectedRooms.reduce(
    (sum, r) => sum + Number(r.price || 0) * nights,
    0
  );

  const handleGoToDetails = () => {
    if (!search.checkIn || !search.checkOut) {
      alert('Please select both Check-in and Check-out dates.');
      return;
    }

    const requiredGuests = Number(search.guests || 1);
    if (totalSelectedCapacity < requiredGuests) {
      alert(
        `you selected ${requiredGuests} guests, but the capacity or selected room is ${totalSelectedCapacity}. please select room as your guests count or select more than one room.`
      );
      return;
    }

    navigate('/room-details', {
      state: {
        bookingData: { ...search, rooms: selectedRooms.length },
        selectedRooms,
        nights,
      },
    });
  };

  return (
    <div className='min-vh-100 bg-brand-light pb-5'>
      <div
        className='bg-white border-bottom py-3 shadow-sm sticky-top'
        style={{ zIndex: 1020 }}
      >
        <div className='container'>
          <div className='row g-2 align-items-end justify-content-between'>
            <div className='col-6 col-sm-4 col-md-3'>
              <label className='form-label text-muted small fw-bold mb-1'>
                CHECK-IN DATE
              </label>
              <input
                type='date'
                name='checkIn'
                min={today}
                value={search.checkIn}
                onChange={handleSearchChange}
                className='form-control form-control-sm bg-light fw-semibold rounded-3'
              />
            </div>

            <div className='col-6 col-sm-4 col-md-3'>
              <label className='form-label text-muted small fw-bold mb-1'>
                CHECK-OUT DATE
              </label>
              <input
                type='date'
                name='checkOut'
                min={search.checkIn || today}
                value={search.checkOut}
                onChange={handleSearchChange}
                className='form-control form-control-sm bg-light fw-semibold rounded-3'
              />
            </div>

            <div className='col-6 col-sm-4 col-md-2'>
              <label className='form-label text-muted small fw-bold mb-1'>
                GUESTS
              </label>
              <select
                name='guests'
                value={search.guests}
                onChange={(e) =>
                  setSearch({ ...search, guests: Number(e.target.value) })
                }
                className='form-select form-select-sm bg-light fw-semibold rounded-3'
              >
                {[1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20].map((num) => (
                  <option key={num} value={num}>
                    {num} Guest{num > 1 ? 's' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className='col-6 col-md-4 d-flex align-items-center justify-content-md-end gap-3 mt-2 mt-md-0'>
              <div className='text-md-end'>
                <span className='text-muted small d-block'>TOTAL STAY</span>
                <strong className='text-primary'>
                  {search.checkIn && search.checkOut
                    ? `${nights} Night(s)`
                    : 'Select Dates'}
                </strong>
              </div>

              <button
                type='button'
                className='btn btn-outline-primary btn-sm rounded-pill px-3 fw-semibold'
                onClick={() => navigate('/')}
              >
                ← Home
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className='container my-4'>
        <div className='d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2'>
          <div>
            <span className='badge bg-primary bg-opacity-10 text-primary mb-1'>
              Step 1 of 4
            </span>
            <h4 className='fw-bold mb-0'>
              Select Rooms & Suites ({processedRooms.length})
            </h4>
          </div>

          <div className='d-flex flex-wrap align-items-center gap-3'>
            <div className='form-check form-switch mb-0'>
              <input
                className='form-check-input'
                type='checkbox'
                id='availSwitch'
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
              />
              <label
                className='form-check-label small fw-semibold'
                htmlFor='availSwitch'
              >
                Available Only
              </label>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className='form-select form-select-sm rounded-pill px-3 bg-white fw-semibold'
              style={{ width: 'auto' }}
            >
              <option value='DEFAULT'>Sort: Recommended</option>
              <option value='LOW_TO_HIGH'>Price: Low to High</option>
              <option value='HIGH_TO_LOW'>Price: High to Low</option>
            </select>
          </div>
        </div>

        {types.length > 1 && (
          <div className='d-flex flex-wrap gap-2 mb-4'>
            {types.map((t) => (
              <button
                key={t}
                className={`btn btn-sm rounded-pill px-4 py-2 text-capitalize fw-semibold ${
                  filter === t ? 'btn-brand-blue' : 'bg-white text-dark border'
                }`}
                onClick={() => setFilter(t)}
              >
                {t}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className='text-center py-5'>
            <div className='spinner-border text-primary'></div>
          </div>
        ) : processedRooms.length === 0 ? (
          <div className='card rounded-4 p-5 text-center text-muted clean-card'>
            No rooms found for this category.
          </div>
        ) : (
          <div className='row g-4'>
            {processedRooms.map((room) => {
              const id = room._id || room.id;
              const isSelected = selectedIds.includes(id);
              const isBooked = room.isavailable === false;

              return (
                <div className='col-12 col-lg-6 d-flex' key={id}>
                  <div
                    className={`card w-100 rounded-4 overflow-hidden clean-card ${
                      isSelected ? 'border border-2 border-primary' : ''
                    }`}
                  >
                    <div className='row g-0 h-100 align-items-stretch'>
                      <SelectRoomMedia
                        room={room}
                        onQuickView={(r) => setQuickViewRoom(r)}
                      />

                      <div className='col-md-7 d-flex flex-column'>
                        <div className='card-body d-flex flex-column h-100 p-3'>
                          <div className='d-flex justify-content-between align-items-start gap-2 mb-1'>
                            <div className='text-truncate'>
                              <h5 className='fw-bold mb-0 text-capitalize text-truncate'>
                                {room.roomtype || `Room #${room.roomnumber}`}
                              </h5>
                              <small className='text-muted'>
                                Room #{room.roomnumber} • Floor {room.floor}
                              </small>
                            </div>
                            <span
                              className={`badge rounded-pill ${
                                isBooked
                                  ? 'bg-danger bg-opacity-10 text-danger'
                                  : 'bg-success bg-opacity-10 text-success'
                              }`}
                            >
                              {isBooked ? 'Unavailable' : 'Available'}
                            </span>
                          </div>

                          <div className='d-flex flex-wrap gap-1 my-2'>
                            {room.capacity && (
                              <span className='badge bg-light text-dark border'>
                                Capacity: {room.capacity}
                              </span>
                            )}
                            {room.anemities?.ac && (
                              <span className='badge bg-light text-dark border'>
                                AC
                              </span>
                            )}
                            {room.anemities?.wifi && (
                              <span className='badge bg-light text-dark border'>
                                Free Wi-Fi
                              </span>
                            )}
                            {room.anemities?.mealplan && (
                              <span className='badge bg-light text-dark border text-capitalize'>
                                {room.anemities.mealplan}
                              </span>
                            )}
                            {room.anemities?.balconeyview && (
                              <span className='badge bg-light text-dark border'>
                                Balcony View
                              </span>
                            )}
                            {room.anemities?.customFacilities?.map(
                              (fac, idx) => (
                                <span
                                  key={idx}
                                  className='badge bg-light text-dark border'
                                >
                                  {fac}
                                </span>
                              )
                            )}
                          </div>

                          <div className='mt-auto pt-2 border-top d-flex justify-content-between align-items-center'>
                            <div>
                              <strong className='fs-5 text-dark'>
                                ₹{room.price}
                              </strong>
                              <span className='text-muted small'> / night</span>
                            </div>
                            <button
                              disabled={isBooked}
                              onClick={() => toggleRoom(id)}
                              className={`btn btn-sm fw-semibold px-4 py-2 rounded-pill ${
                                isSelected
                                  ? 'btn-outline-primary'
                                  : 'btn-brand-blue'
                              }`}
                            >
                              {isBooked
                                ? 'Unavailable'
                                : isSelected
                                  ? 'Selected ✓'
                                  : 'Select Room'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <QuickViewModal
        room={quickViewRoom}
        isSelected={
          quickViewRoom
            ? selectedIds.includes(quickViewRoom._id || quickViewRoom.id)
            : false
        }
        onClose={() => setQuickViewRoom(null)}
        onToggleSelect={toggleRoom}
      />

      {selectedRooms.length > 0 && (
        <div
          className='fixed-bottom py-3 shadow-lg border-top border-secondary'
          style={{
            backgroundColor: '#1e2436',
            color: '#ffffff',
            zIndex: 1040,
          }}
        >
          <div className='container d-flex flex-wrap justify-content-between align-items-center gap-3'>
            <div className='d-flex align-items-center flex-wrap gap-2'>
              <span
                className='badge fs-6 px-3 py-2 rounded-pill'
                style={{ backgroundColor: '#0d6efd', color: '#ffffff' }}
              >
                {selectedRooms.length} Room(s) Selected
              </span>
              <span
                className={`badge px-3 py-2 rounded-pill ${
                  totalSelectedCapacity < Number(search.guests || 1)
                    ? 'bg-danger text-white'
                    : 'bg-success text-white'
                }`}
              >
                Capacity: {totalSelectedCapacity} / {search.guests} Guests
              </span>
              <span className='small text-white fw-medium'>
                Est. Total ({nights}N):{' '}
                <strong className='text-warning fs-6'>₹{estimatedTotal}</strong>
              </span>
            </div>

            <button
              type='button'
              onClick={handleGoToDetails}
              className='btn fw-bold px-4 py-2 rounded-pill shadow'
              style={{
                backgroundColor: '#0d6efd',
                color: '#ffffff',
                border: 'none',
              }}
            >
              Review Room Details →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SelectRoom;
