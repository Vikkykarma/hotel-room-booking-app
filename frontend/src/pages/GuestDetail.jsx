import React, { useState } from 'react';
import api from '../api/axios';
import { useLocation, useNavigate } from 'react-router-dom';
import HandleRazorPayment from './PaymentGateway';

const GuestDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const checkoutData = location.state?.checkoutData;

  const [guest, setGuest] = useState({
    fullName: '',
    email: '',
    phone: '',
    idType: 'Aadhaar Card',
    idNumber: '',
    specialRequest: '',
  });

  const initialTotal = Number(checkoutData?.grandTotal || 0);
  const [paymentMode, setPaymentMode] = useState('PARTIAL');
  const [paymentChannel, setPaymentChannel] = useState('QR_SCAN'); // 'QR_SCAN' | 'RAZORPAY'
  const [advanceAmount, setAdvanceAmount] = useState(
    Math.max(1, Math.round(initialTotal / 2))
  );
  const [screenshotFile, setScreenshotFile] = useState(null);
  const [screenshotPreview, setScreenshotPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!checkoutData) {
    return (
      <div className='container py-5 text-center'>
        <h4 className='fw-bold mb-2'>No Active Reservation</h4>
        <p className='text-muted mb-4'>
          Please go back and select a room before entering guest details.
        </p>
        <button
          className='btn btn-brand-blue rounded-pill px-4 py-2'
          onClick={() => navigate('/select-room')}
        >
          Back to Rooms
        </button>
      </div>
    );
  }

  const {
    bookingData,
    selectedRooms,
    selectedFoodItems = [],
    selectedExtraItems = [],
    nights,
    subTotal,
    gst,
    grandTotal,
  } = checkoutData;

  const payableNow =
    paymentMode === 'PARTIAL' ? Number(advanceAmount) : Number(grandTotal);

  const upiId = process.env.REACT_APP_HOTEL_UPI_ID || 'royalstay@upi';
  const upiName = encodeURIComponent(
    process.env.REACT_APP_HOTEL_UPI_NAME || 'RoyalStay Hotels'
  );
  const upiLink = `upi://pay?pa=${upiId}&pn=${upiName}&am=${payableNow}&cu=INR`;
  const qrImageUrl = `https://qrserver.com{encodeURIComponent(
    upiLink
  )}`;

  const handleChange = (e) => {
    setGuest({ ...guest, [e.target.name]: e.target.value });
  };

  const handleScreenshotChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setScreenshotFile(file);
      setScreenshotPreview(URL.createObjectURL(file));
    }
  };

  const uploadPaymentScreenshot = async () => {
    if (!screenshotFile) return '';
    const formData = new FormData();
    formData.append('screenshot', screenshotFile);
    const res = await api.post('/admin/upload-screenshot', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data?.url || '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!payableNow || payableNow <= 0) {
      setError('Kripya valid advance ya full payment amount enter karein.');
      return;
    }

    if (
      paymentMode === 'PARTIAL' &&
      (payableNow < 1 || payableNow >= grandTotal)
    ) {
      setError(
        `Partial advance amount ₹1 se ₹${grandTotal - 1} ke beech hona chahiye.`
      );
      return;
    }

    if (paymentChannel === 'QR_SCAN' && !screenshotFile) {
      setError(
        'QR Code scan karke payment karne ke baad screenshot upload karna zaroori hai.'
      );
      return;
    }

    setLoading(true);
    try {
      const uploadedScreenshotUrl = await uploadPaymentScreenshot();

      const payload = {
        rooms: selectedRooms.map((r) => r._id || r.id),
        foodItems: selectedFoodItems,
        extraItems: selectedExtraItems,
        guestDetails: {
          fullName: guest.fullName,
          email: guest.email,
          phone: guest.phone,
          idType: guest.idType,
          idNumber: guest.idNumber,
          specialRequest: guest.specialRequest,
        },
        checkIn: bookingData.checkIn,
        checkOut: bookingData.checkOut,
        nights: Number(nights),
        guestsCount: Number(bookingData.guests),
        subTotal: Number(subTotal),
        gst: Number(gst),
        totalAmount: Number(grandTotal),
        paymentMethod: 'UPI / QR',
        paymentStatus: 'Pending',
        paymentScreenshot: uploadedScreenshotUrl,
      };

      if (paymentChannel === 'QR_SCAN') {
        const res = await api.post('/booking/roombooking', {
          bookingPayload: payload,
          paidNowAmount: payableNow,
        });
        alert(
          res.data?.message || 'QR Payment Screenshot submitted & Room Booked!'
        );
        localStorage.setItem('booking_updated', Date.now().toString());
        navigate('/userdashboard', { state: { booking: res.data?.booking } });
      } else {
        await HandleRazorPayment(payload, navigate, payableNow);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Booking failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='min-vh-100 bg-brand-light pb-5'>
      <div className='bg-white border-bottom py-3 shadow-sm'>
        <div className='container d-flex flex-wrap justify-content-between align-items-center gap-3'>
          <div>
            <span className='badge bg-primary bg-opacity-10 text-primary mb-1'>
              Step 4 of 4 • Final Confirmation
            </span>
            <h4 className='fw-bold mb-0'>Guest Details & Payment</h4>
          </div>
          <button
            className='btn btn-outline-primary btn-sm rounded-pill px-4 fw-semibold'
            onClick={() => navigate(-1)}
          >
            ← Back
          </button>
        </div>
      </div>

      <div className='container my-4'>
        <div className='row g-4'>
          <div className='col-lg-8'>
            <div className='card rounded-4 p-4 clean-card'>
              <h5 className='fw-bold mb-1'>Primary Guest Information</h5>
              <p className='text-muted small mb-4'>
                Guest details enter karein aur QR code scan karke ya online
                payment se room book karein.
              </p>

              {error && (
                <div className='alert alert-danger py-2 small' role='alert'>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className='row g-3'>
                  <div className='col-md-6'>
                    <label className='form-label small fw-bold text-muted'>
                      FULL NAME *
                    </label>
                    <input
                      type='text'
                      name='fullName'
                      placeholder='Enter full name'
                      className='form-control bg-light'
                      value={guest.fullName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className='col-md-6'>
                    <label className='form-label small fw-bold text-muted'>
                      PHONE NUMBER *
                    </label>
                    <input
                      type='tel'
                      name='phone'
                      placeholder='+91 98765 43210'
                      className='form-control bg-light'
                      value={guest.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className='col-12'>
                    <label className='form-label small fw-bold text-muted'>
                      EMAIL ADDRESS *
                    </label>
                    <input
                      type='email'
                      name='email'
                      placeholder='guest@example.com'
                      className='form-control bg-light'
                      value={guest.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className='col-md-6'>
                    <label className='form-label small fw-bold text-muted'>
                      ID PROOF TYPE
                    </label>
                    <select
                      name='idType'
                      className='form-select bg-light'
                      value={guest.idType}
                      onChange={handleChange}
                    >
                      <option value='Aadhaar Card'>Aadhaar Card</option>
                      <option value='Passport'>Passport</option>
                      <option value='Driving License'>Driving License</option>
                      <option value='Voter ID'>Voter ID</option>
                    </select>
                  </div>
                  <div className='col-md-6'>
                    <label className='form-label small fw-bold text-muted'>
                      ID NUMBER
                    </label>
                    <input
                      type='text'
                      name='idNumber'
                      placeholder='Enter ID number'
                      className='form-control bg-light'
                      value={guest.idNumber}
                      onChange={handleChange}
                    />
                  </div>
                  <div className='col-12'>
                    <label className='form-label small fw-bold text-muted'>
                      SPECIAL REQUEST (OPTIONAL)
                    </label>
                    <textarea
                      name='specialRequest'
                      rows='2'
                      className='form-control bg-light'
                      placeholder='Early check-in, high floor, airport pickup, etc.'
                      value={guest.specialRequest}
                      onChange={handleChange}
                    ></textarea>
                  </div>

                  {/* Step A: Choose Payment Amount (Partial / Full) */}
                  <div className='col-12 mt-4'>
                    <h6 className='fw-bold mb-2'>1. Choose Payment Plan *</h6>
                    <div className='row g-3'>
                      {[
                        {
                          mode: 'PARTIAL',
                          title: 'Partial / Advance Payment',
                          sub: 'Pay advance now, remaining at checkout',
                        },
                        {
                          mode: 'FULL',
                          title: 'Full Payment',
                          sub: `Pay ₹${grandTotal} now`,
                        },
                      ].map((plan) => (
                        <div className='col-12 col-sm-6' key={plan.mode}>
                          <div
                            onClick={() => setPaymentMode(plan.mode)}
                            className={`p-3 rounded-4 border h-100 ${
                              paymentMode === plan.mode
                                ? 'bg-primary bg-opacity-10 border-primary text-primary shadow-sm'
                                : 'bg-light text-dark'
                            }`}
                            style={{ cursor: 'pointer' }}
                          >
                            <div className='fw-bold small'>{plan.title}</div>
                            <div
                              className='text-muted mt-1'
                              style={{ fontSize: '0.76rem' }}
                            >
                              {plan.sub}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {paymentMode === 'PARTIAL' && (
                      <div className='mt-3 p-3 rounded-4 bg-warning bg-opacity-10 border border-warning'>
                        <label className='form-label small fw-bold text-dark mb-1'>
                          Enter Advance Amount (₹)
                        </label>
                        <input
                          type='number'
                          min={1}
                          max={grandTotal - 1}
                          value={advanceAmount}
                          onChange={(e) =>
                            setAdvanceAmount(Number(e.target.value))
                          }
                          className='form-control form-control-sm fw-bold'
                          style={{ maxWidth: '240px' }}
                          required
                        />
                        <small className='text-muted d-block mt-1'>
                          Remaining Due at Checkout:{' '}
                          <strong>
                            ₹{Math.max(0, grandTotal - advanceAmount)}
                          </strong>
                        </small>
                      </div>
                    )}
                  </div>

                  {/* Step B: Choose Payment Method (QR Scan + Screenshot OR Razorpay) */}
                  <div className='col-12 mt-4'>
                    <h6 className='fw-bold mb-2'>2. Select Payment Method *</h6>
                    <div className='row g-3 mb-3'>
                      <div className='col-sm-6'>
                        <div
                          onClick={() => setPaymentChannel('QR_SCAN')}
                          className={`p-3 rounded-4 border ${
                            paymentChannel === 'QR_SCAN'
                              ? 'border-primary bg-primary bg-opacity-10 text-primary fw-bold'
                              : 'bg-light'
                          }`}
                          style={{ cursor: 'pointer' }}
                        >
                          📱 Scan QR Code & Upload Screenshot
                        </div>
                      </div>
                      <div className='col-sm-6'>
                        <div
                          onClick={() => setPaymentChannel('RAZORPAY')}
                          className={`p-3 rounded-4 border ${
                            paymentChannel === 'RAZORPAY'
                              ? 'border-primary bg-primary bg-opacity-10 text-primary fw-bold'
                              : 'bg-light'
                          }`}
                          style={{ cursor: 'pointer' }}
                        >
                          💳 Pay Instantly via Razorpay
                        </div>
                      </div>
                    </div>

                    {paymentChannel === 'QR_SCAN' && (
                      <div className='p-4 rounded-4 bg-light border text-center'>
                        <span className='badge bg-primary mb-2'>
                          SCAN & PAY ₹{payableNow}
                        </span>
                        <h6 className='fw-bold mb-1'>
                          Scan QR with GPay, PhonePe, Paytm or any UPI App
                        </h6>
                        <p className='text-muted small mb-3'>
                          UPI ID: <strong>{upiId}</strong>
                        </p>

                        <div className='bg-white p-3 rounded-4 d-inline-block shadow-sm border mb-3'>
                          <img
                            src={qrImageUrl}
                            alt='UPI Payment QR Code'
                            style={{ width: '200px', height: '200px' }}
                          />
                        </div>

                        <div className='text-start mt-2'>
                          <label className='form-label small fw-bold text-dark'>
                            Upload Payment Screenshot (Required for QR Booking)
                            *
                          </label>
                          <input
                            type='file'
                            accept='image/*'
                            className='form-control form-control-sm'
                            onChange={handleScreenshotChange}
                            required
                          />
                          {screenshotPreview && (
                            <div className='text-center mt-3'>
                              <img
                                src={screenshotPreview}
                                alt='Payment Screenshot Preview'
                                className='rounded-3 border shadow-sm'
                                style={{ maxHeight: '150px' }}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className='col-12 mt-4'>
                    <button
                      type='submit'
                      disabled={loading}
                      className='btn btn-brand-blue w-100 py-3 rounded-pill fs-6'
                    >
                      {loading
                        ? 'Processing Booking...'
                        : paymentChannel === 'QR_SCAN'
                          ? `Submit Screenshot & Book Room (₹${payableNow}) →`
                          : `Pay ₹${payableNow} Online & Book Room →`}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>

          {/* Right Summary Card */}
          <div className='col-lg-4'>
            <div
              className='card rounded-4 p-4 sticky-top clean-card'
              style={{ top: '90px', zIndex: 1 }}
            >
              <h5 className='fw-bold border-bottom pb-3 mb-3'>
                Booking Summary
              </h5>
              <div className='small mb-3 bg-light p-3 rounded-3'>
                <div className='d-flex justify-content-between mb-1'>
                  <span className='text-muted'>Check-In</span>
                  <strong>{bookingData.checkIn || 'N/A'}</strong>
                </div>
                <div className='d-flex justify-content-between mb-1'>
                  <span className='text-muted'>Check-Out</span>
                  <strong>{bookingData.checkOut || 'N/A'}</strong>
                </div>
                <div className='d-flex justify-content-between'>
                  <span className='text-muted'>Duration & Guests</span>
                  <strong>
                    {nights}N, {bookingData.guests} Guests
                  </strong>
                </div>
              </div>

              <div className='mb-3'>
                <h6 className='fw-bold small text-uppercase text-muted mb-2'>
                  Rooms
                </h6>
                {selectedRooms.map((r) => (
                  <div
                    key={r._id || r.id}
                    className='d-flex justify-content-between small mb-2'
                  >
                    <span className='text-capitalize'>
                      {r.roomtype || 'Room'} (#{r.roomnumber}) × {nights}N
                    </span>
                    <strong>₹{r.price * nights}</strong>
                  </div>
                ))}
              </div>

              <hr />
              <div className='d-flex justify-content-between small mb-1'>
                <span className='text-muted'>Subtotal</span>
                <span>₹{subTotal}</span>
              </div>
              <div className='d-flex justify-content-between small mb-3'>
                <span className='text-muted'>GST (12%)</span>
                <span>₹{gst}</span>
              </div>
              <div className='d-flex justify-content-between align-items-center bg-primary bg-opacity-10 p-3 rounded-3'>
                <strong className='text-dark'>Total Bill</strong>
                <strong className='fs-4 text-primary'>₹{grandTotal}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuestDetails;
