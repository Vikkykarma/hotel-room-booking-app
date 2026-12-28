import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { FaEdit, FaSave, FaTimes, FaCheckCircle } from 'react-icons/fa';
import api from '../../api/axios';
import { fetchUser } from '../../redux/UserSlice';

const UserProfile = ({ user, totalBookings }) => {
  const dispatch = useDispatch();
  const [isEditing, setIsEditing] = useState(false);
  const [updating, setUpdating] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    aadhar: '',
  });

  // जब भी user डेटा लोड या अपडेट हो, फॉर्म को भरें
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        mobile: user.mobile || '',
        email: user.email || '',
        aadhar: user.aadhar || '',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setFormData({
      name: user?.name || '',
      mobile: user?.mobile || '',
      email: user?.email || '',
      aadhar: user?.aadhar || '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setUpdating(true);
      const res = await api.put('/profile/update-profile', formData);

      if (res.data?.success) {
        alert(res.data.message || 'Profile updated successfully!');
        await dispatch(fetchUser()); // Redux store में नया यूज़र डेटा सिंक करें
        setIsEditing(false);
      }
    } catch (error) {
      alert(
        error.response?.data?.message ||
          'Profile update nahi ho payi. Dobara koshish karein.'
      );
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className='card rounded-4 p-4 clean-card border-0 shadow-sm'>
      <div className='d-flex flex-wrap justify-content-between align-items-center mb-4 pb-3 border-bottom gap-2'>
        <div>
          <h5 className='fw-bold mb-1'>Account Information</h5>
          <p className='text-muted small mb-0'>
            Apni personal details aur KYC (Aadhar) information update karein
          </p>
        </div>

        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className='btn btn-outline-primary btn-sm rounded-pill px-3 py-2 d-flex align-items-center gap-2 fw-semibold'
          >
            <FaEdit />
            <span>Edit Profile</span>
          </button>
        )}
      </div>

      {isEditing ? (
        /* Edit Form View */
        <form onSubmit={handleSubmit}>
          <div className='row g-3'>
            <div className='col-md-6'>
              <label className='form-label small fw-semibold text-muted'>
                Full Name *
              </label>
              <input
                type='text'
                name='name'
                value={formData.name}
                onChange={handleChange}
                className='form-control rounded-3'
                required
              />
            </div>

            <div className='col-md-6'>
              <label className='form-label small fw-semibold text-muted'>
                Mobile Number *
              </label>
              <input
                type='tel'
                name='mobile'
                value={formData.mobile}
                onChange={handleChange}
                className='form-control rounded-3'
                required
              />
            </div>

            <div className='col-md-6'>
              <label className='form-label small fw-semibold text-muted'>
                Email Address *
              </label>
              <input
                type='email'
                name='email'
                value={formData.email}
                onChange={handleChange}
                className='form-control rounded-3'
                required
              />
            </div>

            <div className='col-md-6'>
              <label className='form-label small fw-semibold text-muted'>
                Aadhar Number (Optional)
              </label>
              <input
                type='text'
                name='aadhar'
                value={formData.aadhar}
                onChange={handleChange}
                placeholder='12-digit Aadhar number'
                maxLength={12}
                className='form-control rounded-3'
              />
            </div>
          </div>

          <div className='d-flex flex-wrap gap-2 mt-4 pt-3 border-top'>
            <button
              type='submit'
              disabled={updating}
              className='btn btn-brand-blue rounded-pill px-4 py-2 d-flex align-items-center gap-2 fw-semibold'
            >
              <FaSave />
              <span>{updating ? 'Saving...' : 'Save Changes'}</span>
            </button>

            <button
              type='button'
              onClick={handleCancelEdit}
              disabled={updating}
              className='btn btn-light border rounded-pill px-4 py-2 d-flex align-items-center gap-2 fw-semibold'
            >
              <FaTimes />
              <span>Cancel</span>
            </button>
          </div>
        </form>
      ) : (
        /* Read-Only Profile View */
        <div className='row g-4'>
          <div className='col-md-6'>
            <label className='text-muted small d-block'>Full Name</label>
            <div className='fw-semibold fs-6'>
              {user?.name || 'Not Provided'}
            </div>
          </div>

          <div className='col-md-6'>
            <label className='text-muted small d-block'>Mobile Number</label>
            <div className='fw-semibold fs-6'>
              {user?.mobile || 'Not Provided'}
            </div>
          </div>

          <div className='col-md-6'>
            <label className='text-muted small d-block'>Email Address</label>
            <div className='fw-semibold fs-6 d-flex align-items-center gap-2'>
              <span>{user?.email || 'Not Provided'}</span>
              {user?.isverified && (
                <span className='badge bg-success bg-opacity-10 text-success border border-success rounded-pill'>
                  <FaCheckCircle className='me-1' /> Verified
                </span>
              )}
            </div>
          </div>

          <div className='col-md-6'>
            <label className='text-muted small d-block'>Aadhar Number</label>
            <div className='fw-semibold fs-6'>
              {user?.aadhar || 'Not Linked'}
            </div>
          </div>

          <div className='col-md-6'>
            <label className='text-muted small d-block'>Account Role</label>
            <div className='fw-semibold text-capitalize'>
              {user?.role || 'User'}
            </div>
          </div>

          <div className='col-md-6'>
            <label className='text-muted small d-block'>Total Bookings</label>
            <div className='fw-semibold'>{totalBookings}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfile;
