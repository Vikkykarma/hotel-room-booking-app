import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMediaUrl } from '../adminpanel/MediaHelper';

const UserBookings = ({
  bookings,
  loading,
  latestBooking,
  cancellingId,
  handleCancelBooking,
  handlePayDue,
  handleDirectCheckout,
}) => {
  const [filter, setFilter] = useState('ALL');
  const navigate = useNavigate();

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const filteredBookings =
    filter === 'ALL'
      ? bookings
      : bookings.filter((b) => b.bookingStatus === filter);

  return (
    <>
      {latestBooking && (
        <div
          className='alert alert-primary border-0 shadow-sm rounded-4 d-flex flex-wrap justify-content-between align-items-center p-4 mb-4'
          role='alert'
        >
          <div>
            <h5 className='fw-bold mb-1 text-primary'>
              🎉 Booking Updated / Confirmed!
            </h5>
            <p className='mb-0 small text-dark'>
              Thank you, <strong>{latestBooking.guestDetails?.fullName}</strong>
              ! Booking ID:{' '}
              <strong>#{latestBooking._id?.slice(-6).toUpperCase()}</strong>.
            </p>
          </div>
          <span className='badge bg-primary fs-6 px-3 py-2 rounded-pill mt-2 mt-md-0'>
            Total: ₹{latestBooking.totalAmount} • Due: ₹
            {latestBooking.dueAmount ?? 0}
          </span>
        </div>
      )}

      {/* Filter Bar */}
      <div className='d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2'>
        <h5 className='fw-bold mb-0'>
          Reservations ({filteredBookings.length})
        </h5>
        <div className='d-flex flex-wrap gap-2'>
          {['ALL', 'Confirmed', 'Checked-In', 'Checked-Out', 'Cancelled'].map(
            (status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`btn btn-sm rounded-pill px-3 py-2 fw-semibold ${
                  filter === status
                    ? 'btn-brand-blue'
                    : 'bg-white text-dark border'
                }`}
              >
                {status}
              </button>
            )
          )}
        </div>
      </div>

      {/* Bookings List */}
      {loading ? (
        <div className='text-center py-5'>
          <div className='spinner-border text-primary' role='status'></div>
          <p className='text-muted small mt-2'>Loading your bookings...</p>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className='card rounded-4 p-5 text-center clean-card'>
          <h5 className='fw-bold mb-2'>No Bookings Found</h5>
          <p className='text-muted small mb-4'>
            Abhi tak aapki is category mein koi room booking nahi hai.
          </p>
          <div>
            <button
              onClick={() => navigate('/select-room')}
              className='btn btn-brand-blue rounded-pill px-4 py-2'
            >
              Explore Rooms
            </button>
          </div>
        </div>
      ) : (
        <div className='row g-4'>
          {filteredBookings?.map((booking) => {
            const isCancelled = booking.bookingStatus === 'Cancelled';
            const isCheckedOut = booking.bookingStatus === 'Checked-Out';
            const isPaid = booking.paymentStatus === 'Paid';
            const foodList = booking.foodItems || [];
            const extraList = booking.extraItems || [];
            const paymentHistory = booking.paymentHistory || [];
            const paidAmt = Number(booking.paidAmount || 0);
            const dueAmt =
              booking.dueAmount !== undefined
                ? Number(booking.dueAmount)
                : Math.max(0, Number(booking.totalAmount || 0) - paidAmt);

            return (
              <div className='col-12' key={booking._id}>
                <div className='card rounded-4 overflow-hidden clean-card'>
                  <div className='card-header bg-white border-bottom px-4 py-3 d-flex flex-wrap justify-content-between align-items-center gap-2'>
                    <div>
                      <span className='text-muted small me-2'>BOOKING ID:</span>
                      <strong className='text-primary'>
                        #{booking._id?.slice(-8).toUpperCase()}
                      </strong>
                      <span className='text-muted small ms-3 d-block d-sm-inline'>
                        Booked on {formatDate(booking.createdAt)}
                      </span>
                    </div>

                    <div className='d-flex flex-wrap gap-2'>
                      <span
                        className={`badge rounded-pill px-3 py-2 ${
                          isPaid
                            ? 'bg-success bg-opacity-10 text-success border border-success'
                            : 'bg-warning bg-opacity-10 text-dark border border-warning'
                        }`}
                      >
                        Payment: {booking.paymentStatus} (
                        {booking.paymentMethod})
                      </span>

                      <span
                        className={`badge rounded-pill px-3 py-2 ${
                          isCancelled
                            ? 'bg-danger'
                            : booking.bookingStatus === 'Checked-In'
                              ? 'bg-success'
                              : booking.bookingStatus === 'Confirmed'
                                ? 'bg-primary'
                                : 'bg-secondary'
                        }`}
                      >
                        {booking.bookingStatus}
                      </span>
                    </div>
                  </div>

                  <div className='card-body p-4'>
                    <div className='row g-4 align-items-start'>
                      <div className='col-lg-5'>
                        <h6 className='text-uppercase text-muted small fw-bold mb-2'>
                          Booked Room(s) ({booking.rooms?.length || 0})
                        </h6>
                        <div className='d-flex flex-column gap-2'>
                          {booking.rooms?.map((room, index) => (
                            <div
                              key={room._id || index}
                              className='d-flex align-items-center gap-3 bg-light p-2 rounded-3 border'
                            >
                              <img
                                src={
                                  getMediaUrl(room.images?.[0] || room.image) ||
                                  'https://unsplash.com'
                                }
                                alt={room.roomtype || 'Room'}
                                className='rounded-2'
                                style={{
                                  width: '65px',
                                  height: '55px',
                                  objectFit: 'cover',
                                }}
                              />
                              <div>
                                <div className='fw-bold text-capitalize'>
                                  {room.roomtype || 'Deluxe Room'}
                                </div>
                                <small className='text-muted'>
                                  {room.roomnumber
                                    ? `Room #${room.roomnumber} • Floor ${room.floor}`
                                    : `Room ID: ${String(room).slice(-6)}`}
                                </small>
                              </div>
                            </div>
                          ))}
                        </div>

                        {foodList.length > 0 && (
                          <div className='mt-3 pt-2 border-top'>
                            <h6 className='text-uppercase text-primary small fw-bold mb-2'>
                              Ordered Meals ({foodList.length})
                            </h6>
                            <div className='d-flex flex-wrap gap-1'>
                              {foodList.map((food, idx) => (
                                <span
                                  key={food.id || idx}
                                  className='badge bg-primary bg-opacity-10 text-primary px-2 py-1 fw-medium'
                                >
                                  {food.name} × {food.quantity} (₹{food.total})
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {extraList.length > 0 && (
                          <div className='mt-2 pt-2 border-top'>
                            <h6 className='text-uppercase text-warning small fw-bold mb-2'>
                              Extra Stuff ({extraList.length})
                            </h6>
                            <div className='d-flex flex-wrap gap-1'>
                              {extraList.map((ext, idx) => (
                                <span
                                  key={ext.id || idx}
                                  className='badge bg-warning bg-opacity-25 text-dark px-2 py-1 fw-medium'
                                >
                                  {ext.name} × {ext.quantity} (₹{ext.total})
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className='col-lg-4'>
                        <div className='row g-2 small bg-light p-3 rounded-3 mb-3'>
                          <div className='col-6'>
                            <span className='text-muted d-block'>CHECK-IN</span>
                            <strong className='fs-6'>
                              {formatDate(booking.checkIn)}
                            </strong>
                          </div>
                          <div className='col-6'>
                            <span className='text-muted d-block'>
                              CHECK-OUT
                            </span>
                            <strong className='fs-6'>
                              {formatDate(booking.checkOut)}
                            </strong>
                          </div>
                          <div className='col-6 mt-3'>
                            <span className='text-muted d-block'>
                              DURATION & GUESTS
                            </span>
                            <strong>
                              {booking.nights} Night(s), {booking.guestsCount}{' '}
                              Guest(s)
                            </strong>
                          </div>
                          <div className='col-6 mt-3'>
                            <span className='text-muted d-block'>
                              PRIMARY GUEST
                            </span>
                            <strong>{booking.guestDetails?.fullName}</strong>
                          </div>
                        </div>

                        {/* Payment Transactions History */}
                        {(paymentHistory.length > 0 || booking.paymentId) && (
                          <div className='p-3 rounded-3 bg-success bg-opacity-10 border border-success border-opacity-25 small'>
                            <h6 className='fw-bold text-success text-uppercase small mb-2'>
                              🧾 Payment Transaction Details
                            </h6>
                            {paymentHistory.length > 0 ? (
                              <div className='d-flex flex-column gap-2'>
                                {paymentHistory.map((txn, i) => (
                                  <div
                                    key={i}
                                    className='bg-white p-2 rounded-2 border'
                                  >
                                    <div className='d-flex justify-content-between'>
                                      <strong className='text-success'>
                                        ₹{txn.amount}
                                      </strong>
                                      <span className='text-muted'>
                                        {formatDateTime(txn.paidAt)}
                                      </span>
                                    </div>
                                    <div className='text-dark'>
                                      Txn ID:{' '}
                                      <span className='font-monospace fw-semibold'>
                                        {txn.transactionId}
                                      </span>
                                    </div>
                                    <div
                                      className='text-muted'
                                      style={{ fontSize: '11px' }}
                                    >
                                      {txn.note} ({txn.method})
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className='bg-white p-2 rounded-2 border'>
                                <div>
                                  Txn ID:{' '}
                                  <span className='font-monospace fw-semibold'>
                                    {booking.paymentId}
                                  </span>
                                </div>
                                <div className='text-muted'>
                                  Date: {formatDateTime(booking.updatedAt)}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <div className='col-lg-3 text-lg-end border-top border-lg-0 pt-3 pt-lg-0'>
                        <span className='text-muted small d-block'>
                          TOTAL CHECKOUT BILL
                        </span>
                        <h3 className='fw-bold text-primary mb-1'>
                          ₹{booking.totalAmount}
                        </h3>
                        <small className='text-muted d-block'>
                          (Incl. ₹{booking.gst} GST)
                        </small>

                        <div className='mt-2 p-2 rounded-3 bg-light border text-start small'>
                          <div className='d-flex justify-content-between'>
                            <span className='text-muted'>Paid Amount:</span>
                            <strong className='text-success'>₹{paidAmt}</strong>
                          </div>
                          <div className='d-flex justify-content-between'>
                            <span className='text-muted'>Due at Checkout:</span>
                            <strong className='text-danger'>₹{dueAmt}</strong>
                          </div>
                        </div>

                        {dueAmt > 0 && !isCancelled && !isCheckedOut && (
                          <button
                            type='button'
                            onClick={() => handlePayDue(booking)}
                            className='btn btn-success btn-sm rounded-pill px-3 fw-bold mt-2 w-100 shadow-sm'
                          >
                            💳 Pay Due & Checkout (₹{dueAmt})
                          </button>
                        )}

                        {dueAmt === 0 &&
                          booking.bookingStatus === 'Checked-In' && (
                            <button
                              type='button'
                              onClick={() => handleDirectCheckout(booking._id)}
                              className='btn btn-dark btn-sm rounded-pill px-3 fw-bold mt-2 w-100 shadow-sm'
                            >
                              ✓ Complete Checkout Now
                            </button>
                          )}

                        {(booking.bookingStatus === 'Checked-In' ||
                          booking.bookingStatus === 'Confirmed') && (
                          <button
                            onClick={() =>
                              navigate('/order-food', {
                                state: {
                                  existingBookingId: booking._id,
                                  selectedRooms: booking.rooms || [],
                                  nights: booking.nights || 1,
                                },
                              })
                            }
                            className='btn btn-brand-blue btn-sm rounded-pill px-3 fw-semibold mt-2 w-100'
                          >
                            🍽️ + Order Food / Extra Stuff
                          </button>
                        )}

                        {booking.bookingStatus === 'Confirmed' && (
                          <button
                            onClick={() => handleCancelBooking(booking._id)}
                            disabled={cancellingId === booking._id}
                            className='btn btn-outline-danger btn-sm rounded-pill px-3 fw-semibold mt-2 w-100'
                          >
                            {cancellingId === booking._id
                              ? 'Cancelling...'
                              : 'Cancel Booking'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
};

export default UserBookings;
