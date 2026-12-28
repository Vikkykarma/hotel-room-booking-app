import React, { useState, useEffect } from 'react';

const BookingGuestDatesCard = ({
  booking,
  isBookingClosed,
  onSaveGuest,
  onSaveDates,
  savingGuest,
  savingDates,
}) => {
  const [isEditingGuest, setIsEditingGuest] = useState(false);
  const [isEditingDates, setIsEditingDates] = useState(false);
  const [confirmModalData, setConfirmModalData] = useState(null);

  const [guestForm, setGuestForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    idType: 'Aadhaar Card',
    idNumber: '',
    specialRequest: '',
    guestsCount: 1,
  });

  const [dateForm, setDateForm] = useState({
    checkIn: '',
    checkOut: '',
  });

  const syncForms = (b) => {
    if (!b) return;
    setGuestForm({
      fullName: b.guestDetails?.fullName || '',
      email: b.guestDetails?.email || '',
      phone: b.guestDetails?.phone || '',
      idType: b.guestDetails?.idType || 'Aadhaar Card',
      idNumber: b.guestDetails?.idNumber || '',
      specialRequest: b.guestDetails?.specialRequest || '',
      guestsCount: b.guestsCount || 1,
    });
    setDateForm({
      checkIn: b.checkIn ? new Date(b.checkIn).toISOString().split('T')[0] : '',
      checkOut: b.checkOut
        ? new Date(b.checkOut).toISOString().split('T')[0]
        : '',
    });
  };

  useEffect(() => {
    syncForms(booking);
  }, [booking]);

  const formatDate = (d) =>
    d
      ? new Date(d).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : 'N/A';

  const calculateDatePriceImpact = () => {
    if (!dateForm.checkIn || !dateForm.checkOut) return null;
    const start = new Date(dateForm.checkIn);
    const end = new Date(dateForm.checkOut);
    if (end <= start) return null;

    const oldNights = Number(booking.nights || 1);
    const newNights = Math.max(1, Math.ceil((end - start) / 86400000));

    const perNightRoomRate = (booking.rooms || []).reduce(
      (sum, r) => sum + Number(r.price || 0),
      0
    );
    const foodsTotal = (booking.foodItems || []).reduce(
      (sum, f) => sum + Number(f.total || 0),
      0
    );
    const extrasTotal = (booking.extraItems || []).reduce(
      (sum, e) => sum + Number(e.total || 0),
      0
    );

    const newRoomsTotal = perNightRoomRate * newNights;
    const newSubTotal = newRoomsTotal + foodsTotal + extrasTotal;
    const newGst = Math.round(newSubTotal * 0.12);
    const newGrandTotal = newSubTotal + newGst;

    const oldGrandTotal = Number(booking.totalAmount || 0);
    const difference = newGrandTotal - oldGrandTotal;
    const paidSoFar = Number(booking.paidAmount || 0);
    const newDueAmount = Math.max(0, newGrandTotal - paidSoFar);

    return {
      oldNights,
      newNights,
      nightDiff: newNights - oldNights,
      perNightRoomRate,
      oldGrandTotal,
      newGrandTotal,
      difference,
      newDueAmount,
    };
  };

  const priceImpact = isEditingDates ? calculateDatePriceImpact() : null;

  const handleGuestSubmit = async (e) => {
    e.preventDefault();
    const ok = await onSaveGuest(guestForm);
    if (ok) setIsEditingGuest(false);
  };

  const handleDatesSubmit = (e) => {
    e.preventDefault();
    if (!dateForm.checkIn || !dateForm.checkOut) {
      alert('Please select both check-in and check-out dates.');
      return;
    }
    if (new Date(dateForm.checkOut) <= new Date(dateForm.checkIn)) {
      alert('Check-out date must be after check-in date.');
      return;
    }

    const impact = calculateDatePriceImpact();
    setConfirmModalData(impact);
  };

  const handleConfirmSaveDates = async () => {
    const ok = await onSaveDates(dateForm, confirmModalData);
    setConfirmModalData(null);
    if (ok) {
      setIsEditingDates(false);
    }
  };

  return (
    <>
      <div className='card rounded-4 border-0 shadow-sm p-4 mb-4 bg-white'>
        <div className='d-flex flex-wrap justify-content-between align-items-center gap-2 border-bottom pb-3 mb-3'>
          <div>
            <h5 className='fw-bold text-primary mb-0'>
              👤 Guest Information & Stay Dates
            </h5>
            <small className='text-muted'>
              Update guest profile, guest count, or check-in/check-out dates
            </small>
          </div>

          <div className='d-flex gap-2'>
            {!isEditingDates && !isBookingClosed && (
              <button
                type='button'
                onClick={() => {
                  setIsEditingDates(true);
                  setIsEditingGuest(false);
                }}
                className='btn btn-sm btn-outline-dark rounded-pill px-3 fw-semibold'
              >
                📅 Edit Dates
              </button>
            )}
            {!isEditingGuest && (
              <button
                type='button'
                onClick={() => {
                  setIsEditingGuest(true);
                  setIsEditingDates(false);
                }}
                className='btn btn-sm btn-outline-primary rounded-pill px-3 fw-semibold'
              >
                ✎ Edit Guest
              </button>
            )}
          </div>
        </div>

        {/* Edit Check-In / Check-Out Dates Form */}
        {isEditingDates && (
          <form
            onSubmit={handleDatesSubmit}
            className='p-3 rounded-4 bg-light border mb-3'
          >
            <h6 className='fw-bold small text-primary mb-2'>
              📅 Update Check-In & Check-Out Dates
            </h6>
            <div className='row g-3 align-items-end'>
              <div className='col-sm-4'>
                <label className='form-label small fw-bold'>
                  Check-In Date *
                </label>
                <input
                  type='date'
                  className='form-control form-control-sm'
                  value={dateForm.checkIn}
                  onChange={(e) =>
                    setDateForm({ ...dateForm, checkIn: e.target.value })
                  }
                  required
                />
              </div>
              <div className='col-sm-4'>
                <label className='form-label small fw-bold'>
                  Check-Out Date *
                </label>
                <input
                  type='date'
                  className='form-control form-control-sm'
                  min={dateForm.checkIn}
                  value={dateForm.checkOut}
                  onChange={(e) =>
                    setDateForm({ ...dateForm, checkOut: e.target.value })
                  }
                  required
                />
              </div>
              <div className='col-sm-4 d-flex gap-2'>
                <button
                  type='submit'
                  disabled={savingDates}
                  className='btn btn-brand-blue btn-sm rounded-pill px-3 fw-semibold'
                >
                  {savingDates ? 'Saving...' : 'Save Dates'}
                </button>
                <button
                  type='button'
                  onClick={() => {
                    setIsEditingDates(false);
                    syncForms(booking);
                  }}
                  className='btn btn-outline-secondary btn-sm rounded-pill px-3'
                >
                  Cancel
                </button>
              </div>
            </div>

            {/* Live Price Impact Preview Banner */}
            {priceImpact && priceImpact.difference !== 0 && (
              <div
                className={`mt-3 p-2 px-3 rounded-3 small fw-semibold d-flex justify-content-between align-items-center ${
                  priceImpact.difference > 0
                    ? 'bg-warning bg-opacity-25 text-dark border border-warning'
                    : 'bg-info bg-opacity-10 text-primary border border-info'
                }`}
              >
                <span>
                  {priceImpact.difference > 0
                    ? `⚠️ ${priceImpact.nightDiff} Extra Night(s): ₹${priceImpact.difference} extra add honge (Incl. 12% GST)`
                    : `ℹ️ ${Math.abs(priceImpact.nightDiff)} Night(s) Kam: ₹${Math.abs(priceImpact.difference)} bill se kam honge`}
                </span>
                <span className='badge bg-dark'>
                  New Total: ₹{priceImpact.newGrandTotal}
                </span>
              </div>
            )}
          </form>
        )}

        {isEditingGuest ? (
          <form onSubmit={handleGuestSubmit}>
            <div className='row g-3'>
              <div className='col-md-6'>
                <label className='form-label small fw-bold'>Full Name *</label>
                <input
                  type='text'
                  className='form-control'
                  value={guestForm.fullName}
                  onChange={(e) =>
                    setGuestForm({ ...guestForm, fullName: e.target.value })
                  }
                  required
                />
              </div>
              <div className='col-md-6'>
                <label className='form-label small fw-bold'>
                  Phone Number *
                </label>
                <input
                  type='tel'
                  className='form-control'
                  value={guestForm.phone}
                  onChange={(e) =>
                    setGuestForm({ ...guestForm, phone: e.target.value })
                  }
                  required
                />
              </div>
              <div className='col-md-6'>
                <label className='form-label small fw-bold'>
                  Email Address *
                </label>
                <input
                  type='email'
                  className='form-control'
                  value={guestForm.email}
                  onChange={(e) =>
                    setGuestForm({ ...guestForm, email: e.target.value })
                  }
                  required
                />
              </div>
              <div className='col-md-6'>
                <label className='form-label small fw-bold'>
                  Number of Guests *
                </label>
                <input
                  type='number'
                  min={1}
                  max={20}
                  className='form-control'
                  value={guestForm.guestsCount}
                  onChange={(e) =>
                    setGuestForm({ ...guestForm, guestsCount: e.target.value })
                  }
                  required
                />
              </div>
              <div className='col-md-6'>
                <label className='form-label small fw-bold'>
                  ID Proof Type
                </label>
                <select
                  className='form-select'
                  value={guestForm.idType}
                  onChange={(e) =>
                    setGuestForm({ ...guestForm, idType: e.target.value })
                  }
                >
                  <option value='Aadhaar Card'>Aadhaar Card</option>
                  <option value='Passport'>Passport</option>
                  <option value='Driving License'>Driving License</option>
                  <option value='Voter ID'>Voter ID</option>
                </select>
              </div>
              <div className='col-md-6'>
                <label className='form-label small fw-bold'>ID Number</label>
                <input
                  type='text'
                  className='form-control'
                  value={guestForm.idNumber}
                  onChange={(e) =>
                    setGuestForm({ ...guestForm, idNumber: e.target.value })
                  }
                />
              </div>
              <div className='col-12'>
                <label className='form-label small fw-bold'>
                  Special Request
                </label>
                <textarea
                  rows='2'
                  className='form-control'
                  value={guestForm.specialRequest}
                  onChange={(e) =>
                    setGuestForm({
                      ...guestForm,
                      specialRequest: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className='d-flex gap-2 mt-3 pt-2 border-top'>
              <button
                type='submit'
                disabled={savingGuest}
                className='btn btn-brand-blue btn-sm rounded-pill px-4 py-2'
              >
                {savingGuest ? 'Saving...' : 'Save Guest Changes'}
              </button>
              <button
                type='button'
                onClick={() => {
                  setIsEditingGuest(false);
                  syncForms(booking);
                }}
                className='btn btn-outline-secondary btn-sm rounded-pill px-3'
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className='row g-3 small'>
            <div className='col-sm-6'>
              <span className='text-muted d-block'>Full Name</span>
              <strong className='fs-6'>{booking.guestDetails?.fullName}</strong>
            </div>
            <div className='col-sm-6'>
              <span className='text-muted d-block'>Phone Number</span>
              <strong className='fs-6'>{booking.guestDetails?.phone}</strong>
            </div>
            <div className='col-sm-6'>
              <span className='text-muted d-block'>Email Address</span>
              <strong className='fs-6'>{booking.guestDetails?.email}</strong>
            </div>
            <div className='col-sm-6'>
              <span className='text-muted d-block'>Total Guests</span>
              <strong className='fs-6 text-primary'>
                {booking.guestsCount} Guest(s)
              </strong>
            </div>
            <div className='col-sm-6'>
              <span className='text-muted d-block'>ID Proof</span>
              <strong>
                {booking.guestDetails?.idType || 'N/A'}
                {booking.guestDetails?.idNumber
                  ? ` (${booking.guestDetails.idNumber})`
                  : ''}
              </strong>
            </div>
            <div className='col-sm-6'>
              <span className='text-muted d-block'>Stay Dates</span>
              <strong>
                {formatDate(booking.checkIn)} → {formatDate(booking.checkOut)} (
                {booking.nights}N)
              </strong>
            </div>
            {booking.guestDetails?.specialRequest && (
              <div className='col-12'>
                <div className='p-2 rounded-3 bg-light border'>
                  <span className='text-muted d-block'>Special Request:</span>
                  <strong>{booking.guestDetails.specialRequest}</strong>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {confirmModalData && (
        <div
          className='position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3'
          style={{
            backgroundColor: 'rgba(15, 23, 42, 0.72)',
            backdropFilter: 'blur(4px)',
            zIndex: 1080,
          }}
          onClick={() => setConfirmModalData(null)}
        >
          <div
            className='bg-white rounded-4 p-4 shadow-lg border'
            style={{ maxWidth: '440px', width: '100%' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className='text-center mb-3'>
              <span className='badge bg-primary bg-opacity-10 text-primary rounded-pill px-3 py-1 mb-2'>
                📅 Date Change Bill Summary
              </span>
              <h5 className='fw-bold mb-1'>
                {confirmModalData.difference > 0
                  ? `₹${confirmModalData.difference} added in the bill`
                  : confirmModalData.difference < 0
                    ? `₹${Math.abs(confirmModalData.difference)} Bill Kam Ho Raha Hai`
                    : 'bill will be the same'}
              </h5>
              <p className='text-muted small mb-0'>
                {formatDate(dateForm.checkIn)} → {formatDate(dateForm.checkOut)}{' '}
                ({confirmModalData.oldNights}N se {confirmModalData.newNights}N)
              </p>
            </div>

            <div className='p-3 rounded-4 bg-light border small mb-4'>
              <div className='d-flex justify-content-between mb-2'>
                <span className='text-muted'>Previous Total Bill:</span>
                <strong>₹{confirmModalData.oldGrandTotal}</strong>
              </div>
              <div className='d-flex justify-content-between mb-2'>
                <span className='text-muted'>
                  {confirmModalData.difference >= 0
                    ? 'Extra Amount (Incl. 12% GST):'
                    : 'Reduced Amount (Incl. 12% GST):'}
                </span>
                <strong
                  className={
                    confirmModalData.difference > 0
                      ? 'text-danger'
                      : confirmModalData.difference < 0
                        ? 'text-success'
                        : 'text-dark'
                  }
                >
                  {confirmModalData.difference > 0
                    ? `+ ₹${confirmModalData.difference}`
                    : confirmModalData.difference < 0
                      ? `- ₹${Math.abs(confirmModalData.difference)}`
                      : '₹0'}
                </strong>
              </div>
              <hr className='my-2' />
              <div className='d-flex justify-content-between align-items-center mb-1'>
                <span className='fw-bold'>Updated Grand Total:</span>
                <strong className='fs-5 text-primary'>
                  ₹{confirmModalData.newGrandTotal}
                </strong>
              </div>
              <div className='d-flex justify-content-between text-danger fw-semibold'>
                <span>Updated Due at Checkout:</span>
                <span>₹{confirmModalData.newDueAmount}</span>
              </div>
            </div>

            <div className='d-flex gap-2'>
              <button
                type='button'
                disabled={savingDates}
                onClick={handleConfirmSaveDates}
                className='btn btn-brand-blue flex-grow-1 rounded-pill py-2 fw-semibold'
              >
                {savingDates ? 'Updating...' : '✓ Confirm & Update Dates'}
              </button>
              <button
                type='button'
                disabled={savingDates}
                onClick={() => setConfirmModalData(null)}
                className='btn btn-outline-secondary rounded-pill px-4 py-2 fw-semibold'
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BookingGuestDatesCard;
