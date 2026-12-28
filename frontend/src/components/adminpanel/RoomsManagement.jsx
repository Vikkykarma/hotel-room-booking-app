import React from 'react';
import RoomFormModal from './RoomModalForm';
import { getMediaUrl } from './MediaHelper';

const RoomsManagement = ({
  rooms,
  filteredRooms,
  roomFilter,
  setRoomFilter,
  counts,
  checkIsRoomBooked,
  getActiveBookingForRoom,
  showRoomForm,
  setShowRoomForm,
  openAddRoomForm,
  openEditRoomForm,
  onDeleteRoom,
  formProps,
}) => {
  return (
    <div>
      {/* Filter Pills + Add Room Button */}
      <div className='d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3'>
        <div className='d-flex flex-wrap gap-2'>
          <button
            type='button'
            className={`btn btn-sm rounded-pill px-4 fw-semibold ${
              roomFilter === 'all'
                ? 'btn-brand-blue'
                : 'bg-white text-dark border'
            }`}
            onClick={() => setRoomFilter('all')}
          >
            All Rooms ({rooms.length})
          </button>
          <button
            type='button'
            className={`btn btn-sm rounded-pill px-4 fw-semibold ${
              roomFilter === 'available'
                ? 'btn-success'
                : 'btn-outline-success bg-white'
            }`}
            onClick={() => setRoomFilter('available')}
          >
            Available ({counts.availableRooms})
          </button>
          <button
            type='button'
            className={`btn btn-sm rounded-pill px-4 fw-semibold ${
              roomFilter === 'booked'
                ? 'btn-danger'
                : 'btn-outline-danger bg-white'
            }`}
            onClick={() => setRoomFilter('booked')}
          >
            Booked Rooms ({counts.bookedRooms})
          </button>
        </div>

        <button
          type='button'
          className='btn btn-brand-blue btn-sm rounded-pill px-4 fw-semibold'
          onClick={openAddRoomForm}
        >
          + Add New Room
        </button>
      </div>

      {/* Add / Edit Room Form */}
      {showRoomForm && (
        <RoomFormModal {...formProps} onClose={() => setShowRoomForm(false)} />
      )}

      {/* Rooms Table */}
      <div className='card rounded-4 overflow-hidden clean-card border-0 shadow-sm'>
        <div className='table-responsive'>
          <table className='table table-hover align-middle mb-0'>
            <thead className='bg-brand-navy text-white small'>
              <tr>
                <th className='py-3 ps-3'>Media</th>
                <th>Room #</th>
                <th>Type & Floor</th>
                <th>Amenities</th>
                <th>Price</th>
                <th>Status & Guest</th>
                <th className='pe-3'>Actions</th>
              </tr>
            </thead>
            <tbody className='small'>
              {filteredRooms.length === 0 ? (
                <tr>
                  <td colSpan='7' className='text-center py-4 text-muted'>
                    No rooms found in this category.
                  </td>
                </tr>
              ) : (
                filteredRooms.map((r) => {
                  const activeBooking = getActiveBookingForRoom(r._id);
                  const isRoomBooked = checkIsRoomBooked(r);

                  return (
                    <tr
                      key={r._id}
                      className={
                        isRoomBooked ? 'table-danger bg-opacity-10' : ''
                      }
                    >
                      <td className='ps-3'>
                        {r.images?.[0] ? (
                          <img
                            src={getMediaUrl(r.images[0])}
                            alt={r.roomtype}
                            className='rounded-2 border'
                            style={{
                              width: '55px',
                              height: '42px',
                              objectFit: 'cover',
                            }}
                          />
                        ) : (
                          <span className='text-muted'>No Img</span>
                        )}
                        {r.video && (
                          <span className='badge bg-primary ms-1'>Video</span>
                        )}
                      </td>
                      <td className='fw-bold'>#{r.roomnumber}</td>
                      <td>
                        <div className='fw-bold text-capitalize'>
                          {r.roomtype}
                        </div>
                        <span className='text-muted'>
                          Floor {r.floor} • {r.capacity}
                        </span>
                      </td>
                      <td>
                        {r.anemities?.ac && (
                          <span className='badge bg-light text-dark border me-1'>
                            AC
                          </span>
                        )}
                        {r.anemities?.wifi && (
                          <span className='badge bg-light text-dark border me-1'>
                            Wi-Fi
                          </span>
                        )}
                        {r.anemities?.balconeyview && (
                          <span className='badge bg-light text-dark border me-1'>
                            Balcony
                          </span>
                        )}
                        {r.anemities?.mealplan && (
                          <span className='badge bg-primary bg-opacity-10 text-primary text-capitalize'>
                            {r.anemities.mealplan}
                          </span>
                        )}
                      </td>
                      <td className='fw-bold'>₹{r.price}</td>
                      <td>
                        {isRoomBooked ? (
                          <div>
                            <span className='badge bg-danger'>Booked</span>
                            {activeBooking ? (
                              <div className='mt-1 text-dark'>
                                <div>
                                  Guest:{' '}
                                  <strong>
                                    {activeBooking.guestDetails?.fullName}
                                  </strong>
                                </div>
                                <div className='text-muted'>
                                  Out:{' '}
                                  {new Date(
                                    activeBooking.checkOut
                                  ).toLocaleDateString()}
                                </div>
                              </div>
                            ) : (
                              <div className='text-muted mt-1'>Unavailable</div>
                            )}
                          </div>
                        ) : (
                          <span className='badge bg-success'>Available</span>
                        )}
                      </td>
                      <td className='pe-3'>
                        <button
                          type='button'
                          className='btn btn-sm btn-outline-primary rounded-pill px-3 me-2'
                          onClick={() => openEditRoomForm(r)}
                        >
                          Edit
                        </button>
                        <button
                          type='button'
                          className='btn btn-sm btn-outline-danger rounded-pill px-3'
                          onClick={() => onDeleteRoom(r._id)}
                        >
                          Delete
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
    </div>
  );
};

export default RoomsManagement;
