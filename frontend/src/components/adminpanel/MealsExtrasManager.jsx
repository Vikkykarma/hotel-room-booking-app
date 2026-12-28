import React, { useState } from 'react';
import api from '../../api/axios';
import { getMediaUrl } from './MediaHelper';

const MealsExtrasManager = ({ catalog = [], onRefresh }) => {
  const [form, setForm] = useState({
    type: 'meal',
    name: '',
    description: '',
    price: '',
    tag: 'Veg',
    course: 'Main Course',
  });
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      if (imageFile) formData.append('image', imageFile);

      await api.post('/admin/catalog', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      alert(
        `${form.type === 'meal' ? 'Meal' : 'Extra Stuff'} added successfully!`
      );
      setForm({
        type: form.type,
        name: '',
        description: '',
        price: '',
        tag: form.type === 'meal' ? 'Veg' : 'Extra Service',
        course: 'Main Course',
      });
      setImageFile(null);
      e.target.reset();
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add item');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this item?')) return;
    try {
      await api.delete(`/admin/catalog/${id}`);
      onRefresh();
    } catch {
      alert('Failed to delete item');
    }
  };

  return (
    <div>
      <div className='card rounded-4 p-4 mb-4 clean-card border-0 shadow-sm'>
        <h5 className='fw-bold mb-1'>🍽️ Add Meal Option & Extra Stuff</h5>
        <p className='text-muted small mb-3'>
          Yahan se add kiye gaye Meals aur Extra Services user ko booking ke
          waqt dikhenge.
        </p>

        <form onSubmit={handleSubmit}>
          <div className='row g-3'>
            <div className='col-md-3'>
              <label className='form-label small fw-bold'>Category *</label>
              <select
                className='form-select'
                value={form.type}
                onChange={(e) =>
                  setForm({
                    ...form,
                    type: e.target.value,
                    tag: e.target.value === 'meal' ? 'Veg' : 'Extra Service',
                  })
                }
              >
                <option value='meal'>Meal / Food Option</option>
                <option value='extra'>Extra Stuff / Add-on</option>
              </select>
            </div>

            <div className='col-md-4'>
              <label className='form-label small fw-bold'>Item Name *</label>
              <input
                type='text'
                className='form-control'
                placeholder={
                  form.type === 'meal'
                    ? 'e.g. Royal Paneer Thali'
                    : 'e.g. Extra Mattress / Airport Pickup'
                }
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className='col-md-2'>
              <label className='form-label small fw-bold'>Price (₹) *</label>
              <input
                type='number'
                className='form-control'
                placeholder='350'
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
            </div>

            <div className='col-md-3'>
              <label className='form-label small fw-bold'>Tag</label>
              <select
                className='form-select'
                value={form.tag}
                onChange={(e) => setForm({ ...form, tag: e.target.value })}
              >
                {form.type === 'meal' ? (
                  <>
                    <option value='Veg'>Veg</option>
                    <option value='Non-Veg'>Non-Veg</option>
                    <option value='Chef Special'>Chef Special</option>
                    <option value='Popular'>Popular</option>
                  </>
                ) : (
                  <>
                    <option value='Extra Service'>Extra Service</option>
                    <option value='Room Comfort'>Room Comfort</option>
                    <option value='Travel'>Travel</option>
                  </>
                )}
              </select>
            </div>

            <div className='col-md-6'>
              <label className='form-label small fw-bold'>
                Short Description
              </label>
              <input
                type='text'
                className='form-control'
                placeholder='Brief details about this item...'
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </div>

            <div className='col-md-4'>
              <label className='form-label small fw-bold'>
                Item Photo (Optional)
              </label>
              <input
                type='file'
                accept='image/*'
                className='form-control'
                onChange={(e) => setImageFile(e.target.files[0])}
              />
            </div>

            <div className='col-md-2 d-flex align-items-end'>
              <button
                type='submit'
                disabled={submitting}
                className='btn btn-brand-blue w-100 rounded-pill py-2'
              >
                {submitting ? 'Adding...' : '+ Add Item'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Saved Items Grid */}
      <div className='row g-3'>
        {catalog.map((item) => (
          <div className='col-md-4' key={item._id}>
            <div className='card rounded-4 p-3 clean-card border-0 shadow-sm h-100'>
              <div className='d-flex justify-content-between align-items-start gap-2'>
                <div className='d-flex gap-3 align-items-center'>
                  {item.image && (
                    <img
                      src={getMediaUrl(item.image)}
                      alt={item.name}
                      className='rounded-3 border'
                      style={{
                        width: '56px',
                        height: '56px',
                        objectFit: 'cover',
                      }}
                    />
                  )}
                  <div>
                    <span
                      className={`badge mb-1 ${
                        item.type === 'meal'
                          ? 'bg-primary bg-opacity-10 text-primary'
                          : 'bg-warning bg-opacity-25 text-dark'
                      }`}
                    >
                      {item.type === 'meal' ? 'Meal Option' : 'Extra Stuff'} •{' '}
                      {item.tag}
                    </span>
                    <h6 className='fw-bold mb-0'>{item.name}</h6>
                    <div className='fw-bold text-success small'>
                      ₹{item.price}
                    </div>
                  </div>
                </div>
                <button
                  type='button'
                  onClick={() => handleDelete(item._id)}
                  className='btn btn-sm btn-outline-danger rounded-pill'
                >
                  Delete
                </button>
              </div>
              {item.description && (
                <p className='text-muted small mt-2 mb-0'>{item.description}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MealsExtrasManager;
