import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMediaUrl } from './MediaHelper';

const BookingsTable = ({ bookings, onBookingUpdate }) => {
  const navigate = useNavigate();
  const [editingDatesId, setEditingDatesId] = useState(null);
  const [dateForm, setDateForm] = useState({ checkIn: '', checkOut: '' });
  const [previewImg, setPreviewImg] = useState('');

  const startEditingDates = (b) => {
    setEditingDatesId(b._id);
    setDateForm({
      checkIn: b.checkIn ? new Date(b.checkIn).toISOString().split('T')[0] : '',
      checkOut: b.checkOut
        ? new Date(b.checkOut).toISOString().split('T')[0]
        : '',
    });
  };

  const saveDates = (bookingId) => {
    onBookingUpdate(bookingId, {
      checkIn: dateForm.checkIn,
      checkOut: dateForm.checkOut,
    });
    setEditingDatesId(null);
  };

  const handleOpenDetailPage = (booking) => {
    navigate('/admin/booking-detail', { state: { booking } });
  };

  return (
    <>
      <div className='card rounded-4 overflow-hidden clean-card border-0 shadow-sm'>
        <div className='table-responsive'>
          <table className='table table-hover align-middle mb-0'>
            <thead className='bg-brand-navy text-white small'>
              <tr>
                <th className='py-3 ps-3'>Guest Details</th>
                <th>Rooms, Meals & Extras</th>
                <th>Check-In / Out</th>
                <th>Total / Paid / Due</th>
                <th>Payment</th>
                <th className='pe-3'>Booking Status</th>
              </tr>
            </thead>
            <tbody className='small'>
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan='6' className='text-center py-4 text-muted'>
                    No bookings found in this category.
                  </td>
                </tr>
              ) : (
                bookings.map((b) => {
                  const paidAmt = Number(b.paidAmount || 0);
                  const dueAmt =
                    b.dueAmount !== undefined
                      ? Number(b.dueAmount)
                      : Math.max(0, Number(b.totalAmount || 0) - paidAmt);

                  return (
                    <tr
                      key={b._id}
                      onClick={() => handleOpenDetailPage(b)}
                      style={{ cursor: 'pointer' }}
                      title='Click to view full guest & booking details'
                    >
                      <td className='ps-3'>
                        <strong className='text-primary'>
                          {b.guestDetails?.fullName}
                        </strong>
                        <div className='text-muted'>
                          {b.guestDetails?.phone}
                        </div>
                        <div className='text-muted'>
                          {b.guestDetails?.email}
                        </div>
                        {b.guestDetails?.idNumber && (
                          <span className='badge bg-light text-dark border mt-1'>
                            {b.guestDetails.idType}: {b.guestDetails.idNumber}
                          </span>
                        )}
                      </td>

                      <td>
                        {b.rooms?.map((r) => (
                          <span
                            key={r._id}
                            className='badge bg-primary bg-opacity-10 text-primary me-1'
                          >
                            #{r.roomnumber} ({r.roomtype})
                          </span>
                        ))}
                        {b.foodItems?.length > 0 && (
                          <div className='mt-1'>
                            <span className='badge bg-success bg-opacity-10 text-success'>
                              +Meals:{' '}
                              {b.foodItems
                                .map((f) => `${f.name} (×${f.quantity})`)
                                .join(', ')}
                            </span>
                          </div>
                        )}
                        {b.extraItems?.length > 0 && (
                          <div className='mt-1'>
                            <span className='badge bg-warning bg-opacity-25 text-dark'>
                              +Extra:{' '}
                              {b.extraItems
                                .map((e) => `${e.name} (×${e.quantity})`)
                                .join(', ')}
                            </span>
                          </div>
                        )}
                        <div className='text-muted mt-1'>
                          {b.nights}N • {b.guestsCount} Guests
                        </div>
                      </td>

                      <td onClick={(e) => e.stopPropagation()}>
                        {editingDatesId === b._id ? (
                          <div
                            className='d-flex flex-column gap-1'
                            style={{ minWidth: '140px' }}
                          >
                            <input
                              type='date'
                              className='form-control form-control-sm'
                              value={dateForm.checkIn}
                              onChange={(e) =>
                                setDateForm({
                                  ...dateForm,
                                  checkIn: e.target.value,
                                })
                              }
                            />
                            <input
                              type='date'
                              className='form-control form-control-sm'
                              min={dateForm.checkIn}
                              value={dateForm.checkOut}
                              onChange={(e) =>
                                setDateForm({
                                  ...dateForm,
                                  checkOut: e.target.value,
                                })
                              }
                            />
                            <div className='d-flex gap-1 mt-1'>
                              <button
                                type='button'
                                className='btn btn-success btn-sm py-0 px-2'
                                onClick={() => saveDates(b._id)}
                              >
                                Save
                              </button>
                              <button
                                type='button'
                                className='btn btn-light btn-sm border py-0 px-2'
                                onClick={() => setEditingDatesId(null)}
                              >
                                ✕
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div>
                            <div>
                              In: {new Date(b.checkIn).toLocaleDateString()}
                            </div>
                            <div>
                              Out: {new Date(b.checkOut).toLocaleDateString()}
                            </div>
                            <button
                              type='button'
                              className='btn btn-link btn-sm p-0 text-primary text-decoration-none mt-1'
                              onClick={() => startEditingDates(b)}
                            >
                              ✎ Edit Dates
                            </button>
                          </div>
                        )}
                      </td>

                      <td>
                        <strong>Total: ₹{b.totalAmount}</strong>
                        <div className='text-success'>Paid: ₹{paidAmt}</div>
                        <div className='text-danger fw-semibold'>
                          Due: ₹{dueAmt}
                        </div>
                        <div className='text-muted'>{b.paymentMethod}</div>
                        {b.paymentId && (
                          <div
                            className='text-dark font-monospace mt-1'
                            style={{ fontSize: '11px' }}
                          >
                            Txn: {b.paymentId}
                          </div>
                        )}
                        {b.paymentScreenshot && (
                          <button
                            type='button'
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewImg(getMediaUrl(b.paymentScreenshot));
                            }}
                            className='btn btn-sm btn-outline-info py-0 px-2 mt-1 rounded-pill'
                            style={{ fontSize: '11px' }}
                          >
                            🖼️ View Payment Proof
                          </button>
                        )}
                      </td>

                      <td onClick={(e) => e.stopPropagation()}>
                        <select
                          className={`form-select form-select-sm fw-semibold ${
                            b.paymentStatus === 'Paid'
                              ? 'text-success'
                              : b.paymentStatus === 'Partial'
                                ? 'text-warning'
                                : 'text-primary'
                          }`}
                          value={b.paymentStatus}
                          onChange={(e) =>
                            onBookingUpdate(b._id, {
                              paymentStatus: e.target.value,
                            })
                          }
                        >
                          <option value='Pending'>Pending</option>
                          <option value='Partial'>Partial</option>
                          <option value='Paid'>Paid</option>
                          <option value='Failed'>Failed</option>
                        </select>
                      </td>

                      <td className='pe-3' onClick={(e) => e.stopPropagation()}>
                        <select
                          className='form-select form-select-sm fw-semibold'
                          value={b.bookingStatus}
                          onChange={(e) =>
                            onBookingUpdate(b._id, {
                              bookingStatus: e.target.value,
                            })
                          }
                        >
                          <option value='Confirmed'>Confirmed</option>
                          <option value='Checked-In'>Checked-In</option>
                          <option value='Checked-Out'>Checked-Out</option>
                          <option value='Cancelled'>Cancelled</option>
                        </select>

                        <button
                          type='button'
                          onClick={() => handleOpenDetailPage(b)}
                          className='btn btn-sm btn-outline-dark rounded-pill w-100 mt-2 fw-semibold'
                          style={{ fontSize: '11px' }}
                        >
                          👁️ View Details
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Screenshot Modal */}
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
              <h6 className='fw-bold mb-0'>Uploaded Payment Screenshot</h6>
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
    </>
  );
};

export default BookingsTable;
