import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import AdminSidebar from '../components/adminpanel/AdminSidebar';
import AdminHeader from '../components/adminpanel/AdminHeader';
import DashboardOverview from '../components/adminpanel/DashboardOverview';
import BookingsTable from '../components/adminpanel/BookingTable';
import RoomsManagement from '../components/adminpanel/RoomsManagement';
import MealsExtrasManager from '../components/adminpanel/MealsExtrasManager';

const initialRoomForm = {
  roomnumber: '',
  roomtype: 'Deluxe Room',
  capacity: '2 Adults',
  price: '',
  floor: 1,
  isavailable: true,
  anemities: {
    ac: true,
    wifi: true,
    mealplan: 'breakfast',
    balconeyview: false,
    customFacilities: [],
  },
};

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [roomFilter, setRoomFilter] = useState('all');
  const [bookingFilter, setBookingFilter] = useState('all');

  const [stats, setStats] = useState({
    totalRooms: 0,
    availableRooms: 0,
    totalBookings: 0,
    totalRevenue: 0,
  });
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [showRoomForm, setShowRoomForm] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState(null);
  const [roomForm, setRoomForm] = useState(initialRoomForm);

  const [existingImages, setExistingImages] = useState([]);
  const [existingVideo, setExistingVideo] = useState('');
  const [selectedImageFiles, setSelectedImageFiles] = useState([]);
  const [selectedVideoFile, setSelectedVideoFile] = useState(null);
  const [newImagePreviews, setNewImagePreviews] = useState([]);
  const [newVideoPreview, setNewVideoPreview] = useState('');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/dashboard');
      setStats(res?.data.stats || {});
      setRooms(res?.data.rooms || []);
      setBookings(res?.data.bookings || []);
      setCatalog(res?.data.catalog || []);
    } catch (err) {
      console.error(err);
      alert('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    const handleSync = () => fetchDashboardData();
    const handleStorageChange = (e) => {
      if (e.key === 'booking_updated') fetchDashboardData();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('focus', handleSync);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', handleSync);
    };
  }, []);

  const getActiveBookingForRoom = (roomId) => {
    return bookings.find(
      (b) =>
        (b.bookingStatus === 'Confirmed' || b.bookingStatus === 'Checked-In') &&
        b.rooms?.some((r) => String(r._id || r) === String(roomId))
    );
  };

  const checkIsRoomBooked = (room) => {
    return !room.isavailable || Boolean(getActiveBookingForRoom(room._id));
  };

  const counts = {
    totalRooms: rooms.length,
    bookedRooms: rooms.filter((r) => checkIsRoomBooked(r)).length,
    availableRooms: rooms.filter((r) => !checkIsRoomBooked(r)).length,
    totalBookings: bookings.length,
    checkedIn: bookings.filter((b) => b.bookingStatus === 'Checked-In').length,
    pendingPayments: bookings.filter((b) => b.paymentStatus === 'Pending')
      .length,
    cancelled: bookings.filter((b) => b.bookingStatus === 'Cancelled').length,
  };

  const filteredRooms = rooms.filter((r) => {
    const isBooked = checkIsRoomBooked(r);
    if (roomFilter === 'booked') return isBooked;
    if (roomFilter === 'available') return !isBooked;
    return true;
  });

  const filteredBookings = bookings.filter((b) => {
    if (bookingFilter === 'checked-in') return b.bookingStatus === 'Checked-In';
    if (bookingFilter === 'pending-payment')
      return b.paymentStatus === 'Pending';
    if (bookingFilter === 'confirmed') return b.bookingStatus === 'Confirmed';
    return true;
  });

  const handleRoomInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name in roomForm.anemities) {
      setRoomForm({
        ...roomForm,
        anemities: {
          ...roomForm.anemities,
          [name]: type === 'checkbox' ? checked : value,
        },
      });
    } else {
      setRoomForm({
        ...roomForm,
        [name]: type === 'checkbox' ? checked : value,
      });
    }
  };

  const handleAddCustomFacility = (facility) => {
    const current = roomForm.anemities.customFacilities || [];
    if (current.includes(facility)) return;
    setRoomForm({
      ...roomForm,
      anemities: {
        ...roomForm.anemities,
        customFacilities: [...current, facility],
      },
    });
  };

  const handleRemoveCustomFacility = (facility) => {
    const current = roomForm.anemities.customFacilities || [];
    setRoomForm({
      ...roomForm,
      anemities: {
        ...roomForm.anemities,
        customFacilities: current.filter((item) => item !== facility),
      },
    });
  };

  const handleImageFilesChange = (e) => {
    const files = Array.from(e.target.files);
    setSelectedImageFiles(files);
    setNewImagePreviews(files.map((file) => URL.createObjectURL(file)));
  };

  const handleVideoFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedVideoFile(file);
      setNewVideoPreview(URL.createObjectURL(file));
    } else {
      setSelectedVideoFile(null);
      setNewVideoPreview('');
    }
  };

  const resetMediaStates = () => {
    setExistingImages([]);
    setExistingVideo('');
    setSelectedImageFiles([]);
    setSelectedVideoFile(null);
    setNewImagePreviews([]);
    setNewVideoPreview('');
  };

  const openAddRoomForm = () => {
    setActiveTab('rooms');
    setEditingRoomId(null);
    setRoomForm(initialRoomForm);
    resetMediaStates();
    setShowRoomForm(true);
  };

  const openEditRoomForm = (room) => {
    setActiveTab('rooms');
    setEditingRoomId(room._id);
    resetMediaStates();
    setRoomForm({
      roomnumber: room.roomnumber,
      roomtype: room.roomtype,
      capacity: room.capacity || '',
      price: room.price,
      floor: room.floor,
      isavailable: !checkIsRoomBooked(room),
      anemities: {
        ac: room.anemities?.ac ?? true,
        wifi: room.anemities?.wifi ?? false,
        mealplan: room.anemities?.mealplan || 'breakfast',
        balconeyview: room.anemities?.balconeyview ?? false,
        customFacilities: room.anemities?.customFacilities || [],
      },
    });
    setExistingImages(room.images || []);
    setExistingVideo(room.video || '');
    setShowRoomForm(true);
  };

  const handleSaveRoom = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('roomnumber', Number(roomForm.roomnumber));
      formData.append('roomtype', roomForm.roomtype);
      formData.append('capacity', roomForm.capacity);
      formData.append('price', Number(roomForm.price));
      formData.append('floor', Number(roomForm.floor));
      formData.append('isavailable', roomForm.isavailable);
      formData.append('anemities', JSON.stringify(roomForm.anemities));

      if (selectedImageFiles.length > 0) {
        selectedImageFiles.forEach((file) => formData.append('images', file));
      }
      if (selectedVideoFile) {
        formData.append('video', selectedVideoFile);
      }

      const config = { headers: { 'Content-Type': 'multipart/form-data' } };

      if (editingRoomId) {
        await api.put(`/admin/update-room/${editingRoomId}`, formData, config);
        alert('Room updated successfully!');
      } else {
        await api.post('/admin/add-room', formData, config);
        alert('New room added successfully!');
      }

      setShowRoomForm(false);
      resetMediaStates();
      fetchDashboardData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving room');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRoom = async (id) => {
    if (!window.confirm('Are you sure you want to delete this room?')) return;
    try {
      await api.delete(`/admin/delete-room/${id}`);
      fetchDashboardData();
    } catch (err) {
      alert('Failed to delete room');
    }
  };

  const handleBookingUpdate = async (bookingId, updates) => {
    try {
      await api.patch(`/admin/booking/${bookingId}`, updates);
      fetchDashboardData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update booking');
    }
  };

  return (
    <div className='d-flex vh-100 overflow-hidden bg-brand-light'>
      <AdminSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        bookingFilter={bookingFilter}
        setBookingFilter={setBookingFilter}
        roomFilter={roomFilter}
        setRoomFilter={setRoomFilter}
        counts={counts}
        onAddRoom={openAddRoomForm}
        onRefresh={fetchDashboardData}
      />

      <div className='flex-grow-1 d-flex flex-column overflow-hidden'>
        <AdminHeader
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onRefresh={fetchDashboardData}
        />

        <main className='container-fluid p-4 overflow-y-auto'>
          {loading ? (
            <div className='text-center py-5'>
              <div className='spinner-border text-primary'></div>
            </div>
          ) : activeTab === 'dashboard' ? (
            <DashboardOverview
              stats={stats}
              rooms={rooms}
              bookings={bookings}
              counts={counts}
              setActiveTab={setActiveTab}
              setBookingFilter={setBookingFilter}
              setRoomFilter={setRoomFilter}
              onAddRoom={openAddRoomForm}
              onRefresh={fetchDashboardData}
              onBookingUpdate={handleBookingUpdate}
            />
          ) : activeTab === 'bookings' ? (
            <div>
              <div className='d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2'>
                <div>
                  <h5 className='fw-bold mb-0'>Bookings Management</h5>
                  <span className='text-muted small'>
                    Update guest check-in/out dates, payment & booking status
                  </span>
                </div>

                <div className='d-flex gap-2 flex-wrap'>
                  <button
                    type='button'
                    className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                      bookingFilter === 'all'
                        ? 'btn-brand-blue'
                        : 'bg-white text-dark border'
                    }`}
                    onClick={() => setBookingFilter('all')}
                  >
                    All ({bookings.length})
                  </button>
                  <button
                    type='button'
                    className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                      bookingFilter === 'checked-in'
                        ? 'btn-brand-blue'
                        : 'bg-white text-dark border'
                    }`}
                    onClick={() => setBookingFilter('checked-in')}
                  >
                    Checked-In ({counts.checkedIn})
                  </button>
                  <button
                    type='button'
                    className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                      bookingFilter === 'pending-payment'
                        ? 'btn-brand-blue'
                        : 'bg-white text-dark border'
                    }`}
                    onClick={() => setBookingFilter('pending-payment')}
                  >
                    Pending Payment ({counts.pendingPayments})
                  </button>
                </div>
              </div>

              <BookingsTable
                bookings={filteredBookings}
                onBookingUpdate={handleBookingUpdate}
              />
            </div>
          ) : activeTab === 'meals-extras' ? (
            <MealsExtrasManager
              catalog={catalog}
              onRefresh={fetchDashboardData}
            />
          ) : (
            <RoomsManagement
              rooms={rooms}
              filteredRooms={filteredRooms}
              roomFilter={roomFilter}
              setRoomFilter={setRoomFilter}
              counts={counts}
              checkIsRoomBooked={checkIsRoomBooked}
              getActiveBookingForRoom={getActiveBookingForRoom}
              showRoomForm={showRoomForm}
              setShowRoomForm={setShowRoomForm}
              openAddRoomForm={openAddRoomForm}
              openEditRoomForm={openEditRoomForm}
              onDeleteRoom={handleDeleteRoom}
              formProps={{
                editingRoomId,
                roomForm,
                onInputChange: handleRoomInputChange,
                onAddCustomFacility: handleAddCustomFacility,
                onRemoveCustomFacility: handleRemoveCustomFacility,
                onImageFilesChange: handleImageFilesChange,
                onVideoFileChange: handleVideoFileChange,
                existingImages,
                existingVideo,
                newImagePreviews,
                newVideoPreview,
                submitting,
                onSave: handleSaveRoom,
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminPanel;
