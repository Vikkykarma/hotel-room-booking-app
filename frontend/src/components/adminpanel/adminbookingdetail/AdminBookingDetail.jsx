import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../../api/axios';
import BookingGuestDatesCard from './BookingGuestDatesCard';
import BookingRoomsCard from './BookingRoomsCard';
import BookingOrdersHistoryCard from './BookingOrdersHistoryCard';
import BookingBillingAddonsCard from './BookingBillingAddonsCard';

const AdminBookingDetail = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const initialBooking = location.state?.booking || null;
  const bookingId = initialBooking?._id;

  const [booking, setBooking] = useState(initialBooking);
  const [loading, setLoading] = useState(!initialBooking);
  const [catalog, setCatalog] = useState([]);
  const [allRooms, setAllRooms] = useState([]);

  const [savingDates, setSavingDates] = useState(false);
  const [savingGuest, setSavingGuest] = useState(false);
  const [updatingRooms, setUpdatingRooms] = useState(false);
  const [recordingPayment, setRecordingPayment] = useState(false);
  const [addingAddons, setAddingAddons] = useState(false);
  const [previewImg, setPreviewImg] = useState('');

  const fetchLatestBooking = async (id) => {
    try {
      setLoading(true);
      const res = await api.get(`/admin/booking/${id}`);
      if (res.data?.booking) setBooking(res.data.booking);
    } catch (err) {
      console.error('Error fetching booking:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCatalogAndRooms = async () => {
    try {
      const [catalogRes, roomsRes] = await Promise.all([
        api.get('/admin/catalog'),
        api.get('/room/getrooms'),
      ]);
      setCatalog(catalogRes.data?.items || []);
      setAllRooms(roomsRes.data?.rooms || []);
    } catch (err) {
      console.error('Error fetching catalog/rooms:', err);
    }
  };

  useEffect(() => {
    if (bookingId) {
      fetchLatestBooking(bookingId);
      fetchCatalogAndRooms();
    }
  }, [bookingId]);

  if (!bookingId) {
    return (
      <div className='container py-5 text-center'>
        <h4 className='fw-bold mb-2'>No Booking Selected</h4>
        <p className='text-muted mb-4'>
          Please open this page by clicking "View Details" on a booking in the
          Admin Dashboard.
        </p>
        <button
          type='button'
          onClick={() => navigate('/admin')}
          className='btn btn-brand-blue rounded-pill px-4 py-2'
        >
          ← Back to Admin Dashboard
        </button>
      </div>
    );
  }

  const formatDateTime = (d) =>
    d
      ? new Date(d).toLocaleString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : 'N/A';

  const notifySync = () =>
    localStorage.setItem('booking_updated', Date.now().toString());

  const handleStatusChange = async (updates) => {
    try {
      const res = await api.patch(`/admin/booking/${booking._id}`, updates);
      setBooking(res.data.booking);
      await fetchCatalogAndRooms();
      notifySync();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const handleSaveGuest = async (guestForm) => {
    setSavingGuest(true);
    try {
      const res = await api.patch(`/admin/booking/${booking._id}`, {
        guestsCount: Number(guestForm.guestsCount),
        guestDetails: {
          fullName: guestForm.fullName,
          email: guestForm.email,
          phone: guestForm.phone,
          idType: guestForm.idType,
          idNumber: guestForm.idNumber,
          specialRequest: guestForm.specialRequest,
        },
      });
      setBooking(res.data.booking);
      notifySync();
      alert('Guest details updated successfully!');
      return true;
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update guest details.');
      return false;
    } finally {
      setSavingGuest(false);
    }
  };

  const handleSaveDates = async (dateForm, priceImpact) => {
    if (!dateForm.checkIn || !dateForm.checkOut) {
      alert('Please select both check-in and check-out dates.');
      return false;
    }
    if (new Date(dateForm.checkOut) <= new Date(dateForm.checkIn)) {
      alert('Check-out date must be after check-in date.');
      return false;
    }
    setSavingDates(true);
    try {
      const res = await api.patch(`/admin/booking/${booking._id}`, {
        checkIn: dateForm.checkIn,
        checkOut: dateForm.checkOut,
      });
      setBooking(res.data.booking);
      notifySync();

      const extraMsg =
        priceImpact?.difference > 0
          ? ` ₹${priceImpact.difference} extra added in the bill.`
          : priceImpact?.difference < 0
            ? ` ₹${Math.abs(priceImpact.difference)} subtract from your bill.`
            : '';

      alert(`Stay dates updated successfully!${extraMsg}`);
      return true;
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update dates.');
      return false;
    } finally {
      setSavingDates(false);
    }
  };

  const handleAddRoom = async (newRoomId) => {
    const currentRoomIds = (booking.rooms || []).map((r) => String(r._id || r));
    setUpdatingRooms(true);
    try {
      const res = await api.patch(`/admin/booking/${booking._id}`, {
        rooms: [...currentRoomIds, newRoomId],
      });
      setBooking(res.data.booking);
      await fetchCatalogAndRooms();
      notifySync();
      alert('Room added to booking & bill recalculated!');
      return true;
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add room.');
      return false;
    } finally {
      setUpdatingRooms(false);
    }
  };

  const handleRemoveRoom = async (roomIdToRemove) => {
    if (!window.confirm('Remove this room from the booking?')) return;
    const updatedRoomIds = (booking.rooms || [])
      .map((r) => String(r._id || r))
      .filter((id) => id !== String(roomIdToRemove));

    setUpdatingRooms(true);
    try {
      const res = await api.patch(`/admin/booking/${booking._id}`, {
        rooms: updatedRoomIds,
      });
      setBooking(res.data.booking);
      await fetchCatalogAndRooms();
      notifySync();
      alert('Room removed & made available again!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to remove room.');
    } finally {
      setUpdatingRooms(false);
    }
  };

  const handleRecordPayment = async (paymentForm) => {
    const amt = Number(paymentForm.amount);
    if (!amt || amt <= 0) {
      alert('Please enter a valid payment amount.');
      return false;
    }
    setRecordingPayment(true);
    try {
      const res = await api.patch(`/admin/booking/${booking._id}`, {
        offlinePayment: {
          amount: amt,
          method: paymentForm.method,
          reference: paymentForm.reference,
          note: paymentForm.note,
        },
      });
      setBooking(res.data.booking);
      notifySync();
      alert(`₹${amt} payment recorded successfully!`);
      return true;
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record payment.');
      return false;
    } finally {
      setRecordingPayment(false);
    }
  };

  const handleAddCatalogItems = async (addonCart) => {
    const selectedItems = catalog.filter((item) => addonCart[item._id] > 0);
    if (selectedItems.length === 0) return false;

    const foodItems = selectedItems
      .filter((i) => i.type === 'meal')
      .map((i) => ({
        id: i._id,
        name: i.name,
        price: Number(i.price),
        quantity: addonCart[i._id],
        total: Number(i.price) * addonCart[i._id],
        tag: i.tag,
        course: i.course,
      }));

    const extraItems = selectedItems
      .filter((i) => i.type === 'extra')
      .map((i) => ({
        id: i._id,
        name: i.name,
        price: Number(i.price),
        quantity: addonCart[i._id],
        total: Number(i.price) * addonCart[i._id],
      }));

    setAddingAddons(true);
    try {
      const res = await api.patch(`/booking/add-addons/${booking._id}`, {
        foodItems,
        extraItems,
      });
      setBooking(res.data.booking);
      notifySync();
      alert('Selected food & extra items added to booking bill!');
      return true;
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add items.');
      return false;
    } finally {
      setAddingAddons(false);
    }
  };

  const handleAddCustomItem = async (customItem) => {
    const payloadItem = {
      id: `custom-${Date.now()}`,
      name: customItem.name.trim(),
      price: Number(customItem.price),
      quantity: Number(customItem.quantity || 1),
      total: Number(customItem.price) * Number(customItem.quantity || 1),
      tag: customItem.tag,
    };

    setAddingAddons(true);
    try {
      const res = await api.patch(`/booking/add-addons/${booking._id}`, {
        foodItems: customItem.type === 'meal' ? [payloadItem] : [],
        extraItems: customItem.type === 'extra' ? [payloadItem] : [],
      });
      setBooking(res.data.booking);
      notifySync();
      alert('Custom item added to guest bill!');
      return true;
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add custom item.');
      return false;
    } finally {
      setAddingAddons(false);
    }
  };

  if (loading || !booking) {
    return (
      <div className='min-vh-100 d-flex align-items-center justify-content-center bg-brand-light'>
        <div className='spinner-border text-primary'></div>
      </div>
    );
  }

  const isBookingClosed =
    booking.bookingStatus === 'Cancelled' ||
    booking.bookingStatus === 'Checked-Out';

  return (
    <div className='min-vh-100 bg-brand-light pb-5'>
      {/* Top Admin Header */}
      <header className='bg-brand-navy text-white py-3 px-3 px-md-4 shadow-sm sticky-top'>
        <div className='container-fluid d-flex flex-wrap justify-content-between align-items-center gap-3'>
          <div className='d-flex align-items-center gap-3'>
            <button
              type='button'
              onClick={() => navigate('/admin')}
              className='btn btn-outline-light btn-sm rounded-pill px-3 fw-semibold'
            >
              ← Back to Admin Dashboard
            </button>
            <div>
              <div className='d-flex align-items-center gap-2'>
                <span className='badge bg-primary'>
                  #{booking._id?.slice(-8).toUpperCase()}
                </span>
                <h5 className='fw-bold mb-0'>Booking & Guest Management</h5>
              </div>
              <small className='text-white-50'>
                Booked on {formatDateTime(booking.createdAt)}
              </small>
            </div>
          </div>

          <div className='d-flex flex-wrap align-items-center gap-2'>
            <select
              className='form-select form-select-sm fw-semibold'
              style={{ width: 'auto' }}
              value={booking.paymentStatus}
              onChange={(e) =>
                handleStatusChange({ paymentStatus: e.target.value })
              }
            >
              <option value='Pending'>Payment: Pending</option>
              <option value='Partial'>Payment: Partial</option>
              <option value='Paid'>Payment: Paid</option>
              <option value='Failed'>Payment: Failed</option>
            </select>

            <select
              className='form-select form-select-sm fw-semibold'
              style={{ width: 'auto' }}
              value={booking.bookingStatus}
              onChange={(e) =>
                handleStatusChange({ bookingStatus: e.target.value })
              }
            >
              <option value='Confirmed'>Status: Confirmed</option>
              <option value='Checked-In'>Status: Checked-In</option>
              <option value='Checked-Out'>Status: Checked-Out</option>
              <option value='Cancelled'>Status: Cancelled</option>
            </select>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className='container-fluid px-3 px-md-4 mt-4'>
        <div className='row g-4'>
          <div className='col-lg-7'>
            <BookingGuestDatesCard
              booking={booking}
              isBookingClosed={isBookingClosed}
              savingGuest={savingGuest}
              savingDates={savingDates}
              onSaveGuest={handleSaveGuest}
              onSaveDates={handleSaveDates}
            />

            <BookingRoomsCard
              rooms={booking.rooms}
              allRooms={allRooms}
              isBookingClosed={isBookingClosed}
              updatingRooms={updatingRooms}
              onAddRoom={handleAddRoom}
              onRemoveRoom={handleRemoveRoom}
            />

            <BookingOrdersHistoryCard booking={booking} />
          </div>

          <div className='col-lg-5'>
            <BookingBillingAddonsCard
              booking={booking}
              catalog={catalog}
              isBookingClosed={isBookingClosed}
              recordingPayment={recordingPayment}
              addingAddons={addingAddons}
              onRecordPayment={handleRecordPayment}
              onAddCatalogItems={handleAddCatalogItems}
              onAddCustomItem={handleAddCustomItem}
              onPreviewScreenshot={setPreviewImg}
            />
          </div>
        </div>
      </div>

      {/* Screenshot Preview Modal */}
      {previewImg && (
        <div
          className='position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3'
          style={{ backgroundColor: 'rgba(0,0,0,0.75)', zIndex: 1065 }}
          onClick={() => setPreviewImg('')}
        >
          <div
            className='bg-white p-3 rounded-4 shadow-lg text-center'
            style={{ maxWidth: '500px', width: '100%' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className='d-flex justify-content-between align-items-center mb-2'>
              <h6 className='fw-bold mb-0'>Payment Screenshot</h6>
              <button
                type='button'
                className='btn-close'
                onClick={() => setPreviewImg('')}
              ></button>
            </div>
            <img
              src={previewImg}
              alt='Payment Proof'
              className='img-fluid rounded-3 border'
              style={{ maxHeight: '70vh' }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookingDetail;
