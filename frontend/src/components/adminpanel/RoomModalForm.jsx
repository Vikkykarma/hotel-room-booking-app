import React, { useState } from 'react';
import { getMediaUrl } from './MediaHelper';

const RoomFormModal = ({
  editingRoomId,
  roomForm,
  onInputChange,
  onAddCustomFacility,
  onRemoveCustomFacility,
  onImageFilesChange,
  onVideoFileChange,
  existingImages,
  existingVideo,
  newImagePreviews,
  newVideoPreview,
  submitting,
  onSave,
  onClose,
}) => {
  const [facilityInput, setFacilityInput] = useState('');

  const handleAddFacilityClick = () => {
    const trimmed = facilityInput.trim();
    if (!trimmed) return;
    onAddCustomFacility(trimmed);
    setFacilityInput('');
  };

  return (
    <div className='card rounded-4 p-4 mb-4 border-start border-4 border-primary bg-white clean-card shadow-sm'>
      <div className='d-flex justify-content-between align-items-center mb-3'>
        <h5 className='fw-bold mb-0'>
          {editingRoomId ? `Edit Room #${roomForm.roomnumber}` : 'Add New Room'}
        </h5>
        <button type='button' className='btn-close' onClick={onClose}></button>
      </div>

      <form onSubmit={onSave}>
        <div className='row g-3'>
          <div className='col-md-3'>
            <label className='form-label small fw-bold'>Room Number *</label>
            <input
              type='number'
              name='roomnumber'
              className='form-control'
              value={roomForm.roomnumber}
              onChange={onInputChange}
              required
            />
          </div>
          <div className='col-md-3'>
            <label className='form-label small fw-bold'>Room Type *</label>
            <input
              type='text'
              name='roomtype'
              className='form-control'
              value={roomForm.roomtype}
              onChange={onInputChange}
              required
            />
          </div>
          <div className='col-md-3'>
            <label className='form-label small fw-bold'>
              Price / Night (₹) *
            </label>
            <input
              type='number'
              name='price'
              className='form-control'
              value={roomForm.price}
              onChange={onInputChange}
              required
            />
          </div>
          <div className='col-md-3'>
            <label className='form-label small fw-bold'>Floor *</label>
            <input
              type='number'
              name='floor'
              className='form-control'
              value={roomForm.floor}
              onChange={onInputChange}
              required
            />
          </div>
          <div className='col-md-6'>
            <label className='form-label small fw-bold'>Capacity</label>
            <input
              type='text'
              name='capacity'
              className='form-control'
              value={roomForm.capacity}
              onChange={onInputChange}
            />
          </div>
          <div className='col-md-6'>
            <label className='form-label small fw-bold'>Meal Plan</label>
            <select
              name='mealplan'
              className='form-select'
              value={roomForm.anemities.mealplan}
              onChange={onInputChange}
            >
              <option value='breakfast'>Breakfast</option>
              <option value='breakfast+dinner'>Breakfast + Dinner</option>
              <option value='unlimited food'>Unlimited Food</option>
            </select>
          </div>

          {/* Standard Checkboxes */}
          <div className='col-12 d-flex flex-wrap gap-4 pt-2'>
            <div className='form-check'>
              <input
                type='checkbox'
                name='ac'
                id='acCheck'
                className='form-check-input'
                checked={roomForm.anemities.ac}
                onChange={onInputChange}
              />
              <label
                htmlFor='acCheck'
                className='form-check-label small fw-semibold'
              >
                AC Available
              </label>
            </div>
            <div className='form-check'>
              <input
                type='checkbox'
                name='wifi'
                id='wifiCheck'
                className='form-check-input'
                checked={roomForm.anemities.wifi}
                onChange={onInputChange}
              />
              <label
                htmlFor='wifiCheck'
                className='form-check-label small fw-semibold'
              >
                Free Wi-Fi
              </label>
            </div>
            <div className='form-check'>
              <input
                type='checkbox'
                name='balconeyview'
                id='balconyCheck'
                className='form-check-input'
                checked={roomForm.anemities.balconeyview}
                onChange={onInputChange}
              />
              <label
                htmlFor='balconyCheck'
                className='form-check-label small fw-semibold'
              >
                Balcony View
              </label>
            </div>
            <div className='form-check'>
              <input
                type='checkbox'
                name='isavailable'
                id='availCheck'
                className='form-check-input'
                checked={roomForm.isavailable}
                onChange={onInputChange}
              />
              <label
                htmlFor='availCheck'
                className='form-check-label small fw-semibold'
              >
                Available for Booking
              </label>
            </div>
          </div>

          {/* Add Custom Facility Section */}
          <div className='col-12'>
            <div className='p-3 rounded-4 border bg-light'>
              <label className='form-label small fw-bold text-primary mb-2'>
                + Add Custom Facilities (e.g. Jacuzzi, Smart TV, Sea View, Mini
                Bar)
              </label>
              <div className='input-group mb-2' style={{ maxWidth: '480px' }}>
                <input
                  type='text'
                  className='form-control form-control-sm'
                  placeholder='Enter new facility name...'
                  value={facilityInput}
                  onChange={(e) => setFacilityInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddFacilityClick();
                    }
                  }}
                />
                <button
                  type='button'
                  onClick={handleAddFacilityClick}
                  className='btn btn-primary btn-sm px-3 fw-semibold'
                >
                  + Add Facility
                </button>
              </div>

              {roomForm.anemities.customFacilities?.length > 0 && (
                <div className='d-flex flex-wrap gap-2 mt-2'>
                  {roomForm.anemities.customFacilities.map((fac, idx) => (
                    <span
                      key={idx}
                      className='badge bg-white text-dark border rounded-pill px-3 py-2 d-inline-flex align-items-center gap-2'
                    >
                      <span>{fac}</span>
                      <button
                        type='button'
                        className='btn-close'
                        style={{ fontSize: '9px' }}
                        onClick={() => onRemoveCustomFacility(fac)}
                      ></button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Room Photos & Tour Video */}
          <div className='col-12 mt-2'>
            <div className='p-3 rounded-4 border bg-light'>
              <h6 className='fw-bold mb-3 text-dark'>
                Room Photos & Tour Video
              </h6>
              <div className='row g-4'>
                <div className='col-md-6'>
                  <label className='form-label small fw-bold'>
                    Upload Room Images (Max 5)
                  </label>
                  <input
                    type='file'
                    accept='image/*'
                    multiple
                    className='form-control mb-3'
                    onChange={onImageFilesChange}
                  />
                  {editingRoomId && existingImages.length > 0 && (
                    <div className='mb-3'>
                      <span className='badge bg-secondary mb-2'>
                        Current Saved Images ({existingImages.length})
                      </span>
                      <div className='d-flex flex-wrap gap-2'>
                        {existingImages.map((img, i) => (
                          <img
                            key={i}
                            src={getMediaUrl(img)}
                            alt={`Existing ${i + 1}`}
                            className='rounded-3 border shadow-sm'
                            style={{
                              width: '85px',
                              height: '65px',
                              objectFit: 'cover',
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                  {newImagePreviews.length > 0 && (
                    <div>
                      <span className='badge bg-success mb-2'>
                        New Images ({newImagePreviews.length})
                      </span>
                      <div className='d-flex flex-wrap gap-2'>
                        {newImagePreviews.map((preview, i) => (
                          <img
                            key={i}
                            src={preview}
                            alt={`New ${i + 1}`}
                            className='rounded-3 border border-2 border-success shadow-sm'
                            style={{
                              width: '85px',
                              height: '65px',
                              objectFit: 'cover',
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className='col-md-6'>
                  <label className='form-label small fw-bold'>
                    Upload Room Tour Video (MP4)
                  </label>
                  <input
                    type='file'
                    accept='video/*'
                    className='form-control mb-3'
                    onChange={onVideoFileChange}
                  />
                  <div className='d-flex flex-wrap gap-3'>
                    {editingRoomId && existingVideo && (
                      <div>
                        <span className='badge bg-secondary d-block mb-2 text-start'>
                          Current Saved Video
                        </span>
                        <video
                          src={getMediaUrl(existingVideo)}
                          controls
                          muted
                          className='rounded-3 border shadow-sm bg-dark'
                          style={{
                            width: '190px',
                            height: '115px',
                            objectFit: 'cover',
                          }}
                        />
                      </div>
                    )}
                    {newVideoPreview && (
                      <div>
                        <span className='badge bg-success d-block mb-2 text-start'>
                          New Video
                        </span>
                        <video
                          src={newVideoPreview}
                          controls
                          muted
                          className='rounded-3 border border-2 border-success shadow-sm bg-dark'
                          style={{
                            width: '190px',
                            height: '115px',
                            objectFit: 'cover',
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className='col-12 mt-3 d-flex gap-2'>
            <button
              type='submit'
              disabled={submitting}
              className='btn btn-brand-blue rounded-pill px-4'
            >
              {submitting
                ? 'Saving...'
                : editingRoomId
                  ? 'Update Room'
                  : 'Save Room'}
            </button>
            <button
              type='button'
              onClick={onClose}
              className='btn btn-outline-secondary rounded-pill px-4'
            >
              Cancel
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default RoomFormModal;
