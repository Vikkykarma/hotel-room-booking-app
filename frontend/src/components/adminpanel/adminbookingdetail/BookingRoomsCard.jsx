import React, { useState } from 'react';
import { getMediaUrl } from '../MediaHelper';

const BookingRoomsCard = ({
  rooms = [],
  allRooms = [],
  isBookingClosed,
  updatingRooms,
  onAddRoom,
  onRemoveRoom,
}) => {
  const [selectedNewRoomId, setSelectedNewRoomId] = useState('');

  const bookedRoomIds = rooms.map((r) => String(r._id || r));
  const availableRoomsToAdd = allRooms.filter(
    (r) => r.isavailable && !bookedRoomIds.includes(String(r._id))
  );

  const handleAddClick = async () => {
    if (!selectedNewRoomId) return;
    const ok = await onAddRoom(selectedNewRoomId);
    if (ok) setSelectedNewRoomId('');
  };

  return (
    <div className='card rounded-4 border-0 shadow-sm p-4 mb-4 bg-white'>
      <div className='mb-3'>
        <h5 className='fw-bold mb-0'>🛏️ Booked Room(s) ({rooms.length})</h5>
        <small className='text-muted'>
          Add available rooms or remove existing rooms from this stay
        </small>
      </div>

      {/* Add Available Room Bar */}
      {!isBookingClosed && (
        <div className='p-3 rounded-4 bg-light border mb-3'>
          <label className='form-label small fw-bold text-primary mb-2'>
            + Add / Assign Another Available Room
          </label>
          <div className='d-flex flex-wrap gap-2'>
            <select
              className='form-select form-select-sm flex-grow-1'
              style={{ minWidth: '220px' }}
              value={selectedNewRoomId}
              onChange={(e) => setSelectedNewRoomId(e.target.value)}
              disabled={updatingRooms}
            >
              <option value=''>
                {availableRoomsToAdd.length > 0
                  ? '-- Select Available Room --'
                  : 'No extra rooms available right now'}
              </option>
              {availableRoomsToAdd.map((room) => (
                <option key={room._id} value={room._id}>
                  Room #{room.roomnumber} • {room.roomtype} (Floor {room.floor})
                  — ₹{room.price}/night
                </option>
              ))}
            </select>
            <button
              type='button'
              disabled={updatingRooms || !selectedNewRoomId}
              onClick={handleAddClick}
              className='btn btn-brand-blue btn-sm rounded-pill px-4 fw-semibold'
            >
              {updatingRooms ? 'Updating...' : '+ Add Room'}
            </button>
          </div>
        </div>
      )}

      {/* Booked Rooms List */}
      <div className='row g-3'>
        {rooms.map((r, idx) => (
          <div className='col-md-6' key={r._id || idx}>
            <div className='d-flex align-items-center justify-content-between gap-2 p-3 rounded-4 border bg-white shadow-sm h-100'>
              <div className='d-flex align-items-center gap-3'>
                {r.images?.[0] && (
                  <img
                    src={getMediaUrl(r.images[0])}
                    alt={r.roomtype}
                    className='rounded-3'
                    style={{
                      width: '68px',
                      height: '58px',
                      objectFit: 'cover',
                    }}
                  />
                )}
                <div className='small'>
                  <div className='fw-bold text-capitalize'>
                    Room #{r.roomnumber} • {r.roomtype}
                  </div>
                  <div className='text-muted'>
                    Floor {r.floor} • {r.capacity || '2 Adults'}
                  </div>
                  <div className='fw-bold text-primary mt-1'>
                    ₹{r.price} / night
                  </div>
                </div>
              </div>

              {!isBookingClosed && rooms.length > 1 && (
                <button
                  type='button'
                  disabled={updatingRooms}
                  onClick={() => onRemoveRoom(r._id)}
                  className='btn btn-sm btn-outline-danger rounded-pill px-2 py-1'
                  title='Remove this room from booking'
                >
                  ✕ Remove
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BookingRoomsCard;
