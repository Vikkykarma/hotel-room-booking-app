import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { getMediaUrl } from '../components/adminpanel/MediaHelper';

const DEFAULT_MEALS = [
  {
    id: 'food-1',
    type: 'meal',
    name: 'Royal Morning Breakfast Buffet',
    description:
      'Fresh fruits, parathas, South Indian platter, juice & coffee.',
    price: 350,
    tag: 'Veg',
    course: 'Breakfast',
    image: 'https://gstatic.com',
  },
  {
    id: 'food-2',
    type: 'meal',
    name: 'Deluxe Lunch Thali',
    description:
      'Paneer dish, dal makhani, seasonal veg, 3 rotis, rice & sweet.',
    price: 499,
    tag: 'Veg',
    course: 'Main Course',
    image: 'https://gstatic.com',
  },
  {
    id: 'food-3',
    type: 'meal',
    name: 'Candlelight Dinner Platter',
    description:
      'Starter, main course, naan, biryani & dessert served in-room.',
    price: 799,
    tag: 'Chef Special',
    course: 'Signature',
    image: 'https://gstatic.com',
  },
];

const DEFAULT_EXTRAS = [
  {
    id: 'extra-1',
    type: 'extra',
    name: 'Extra Foldable Bed / Mattress',
    description: 'Comfortable extra mattress with fresh pillows & duvet.',
    price: 600,
    tag: 'Room Comfort',
  },
  {
    id: 'extra-2',
    type: 'extra',
    name: 'Airport Pickup & Drop Cab',
    description: 'Private AC sedan transfer from/to airport.',
    price: 900,
    tag: 'Travel',
  },
];

const OrderFood = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    existingBookingId = null,
    bookingData = { checkIn: '', checkOut: '', rooms: 1, guests: 2 },
    selectedRooms = [],
    nights = 1,
    roomsSubTotal = 0,
  } = location.state || {};

  const [mealsList, setMealsList] = useState(DEFAULT_MEALS);
  const [extrasList, setExtrasList] = useState(DEFAULT_EXTRAS);
  const [foodCart, setFoodCart] = useState({});
  const [extraCart, setExtraCart] = useState({});
  const [submittingAddon, setSubmittingAddon] = useState(false);

  useEffect(() => {
    const loadCatalog = async () => {
      try {
        const res = await api.get('/admin/catalog');
        const items = res.data?.items || [];
        const adminMeals = items
          .filter((i) => i.type === 'meal')
          .map((i) => ({
            ...i,
            id: i._id,
            image: i.image ? getMediaUrl(i.image) : DEFAULT_MEALS[0].image,
          }));
        const adminExtras = items
          .filter((i) => i.type === 'extra')
          .map((i) => ({
            ...i,
            id: i._id,
          }));

        if (adminMeals.length > 0)
          setMealsList([...adminMeals, ...DEFAULT_MEALS]);
        if (adminExtras.length > 0)
          setExtrasList([...adminExtras, ...DEFAULT_EXTRAS]);
      } catch (err) {
        console.error('Catalog fetch error:', err);
      }
    };
    loadCatalog();
  }, []);

  const updateCartQty = (setter, itemId, delta) => {
    setter((prev) => {
      const currentQty = prev[itemId] || 0;
      const updatedQty = currentQty + delta;
      if (updatedQty <= 0) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: updatedQty };
    });
  };

  if (!existingBookingId && (!selectedRooms || selectedRooms.length === 0)) {
    return (
      <div className='container py-5 text-center'>
        <h4 className='fw-bold mb-3'>No Active Room Reservation</h4>
        <button
          onClick={() => navigate('/select-room')}
          className='btn btn-brand-blue rounded-pill px-4 py-2'
        >
          Select Rooms First
        </button>
      </div>
    );
  }

  const selectedFoodItems = mealsList
    .filter((item) => foodCart[item.id] > 0)
    .map((item) => ({
      ...item,
      quantity: foodCart[item.id],
      total: item.price * foodCart[item.id],
    }));

  const selectedExtraItems = extrasList
    .filter((item) => extraCart[item.id] > 0)
    .map((item) => ({
      ...item,
      quantity: extraCart[item.id],
      total: item.price * extraCart[item.id],
    }));

  const foodSubTotal = selectedFoodItems.reduce(
    (sum, item) => sum + item.total,
    0
  );
  const extraSubTotal = selectedExtraItems.reduce(
    (sum, item) => sum + item.total,
    0
  );

  const subTotal = existingBookingId
    ? foodSubTotal + extraSubTotal
    : roomsSubTotal + foodSubTotal + extraSubTotal;
  const gst = Math.round(subTotal * 0.12);
  const grandTotal = subTotal + gst;

  const handleConfirmAndProceed = async () => {
    if (existingBookingId) {
      if (selectedFoodItems.length === 0 && selectedExtraItems.length === 0) {
        return alert('Please select at least one meal or extra stuff item.');
      }
      setSubmittingAddon(true);
      try {
        const res = await api.patch(
          `/booking/add-addons/${existingBookingId}`,
          {
            foodItems: selectedFoodItems,
            extraItems: selectedExtraItems,
          }
        );
        alert(
          res.data?.message ||
            'Items added to your stay! Amount added to your checkout bill.'
        );
        navigate('/userdashboard', { state: { booking: res.data?.booking } });
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to add items to booking.');
      } finally {
        setSubmittingAddon(false);
      }
      return;
    }

    navigate('/booking', {
      state: {
        checkoutData: {
          bookingData,
          selectedRooms,
          selectedFoodItems,
          selectedExtraItems,
          nights,
          roomsSubTotal,
          foodSubTotal,
          extraSubTotal,
          subTotal,
          gst,
          grandTotal,
        },
      },
    });
  };

  return (
    <div className='min-vh-100 bg-brand-light pb-5'>
      <div className='bg-white border-bottom py-3 shadow-sm'>
        <div className='container d-flex flex-wrap justify-content-between align-items-center gap-3'>
          <div>
            <span className='badge bg-primary bg-opacity-10 text-primary mb-1'>
              {existingBookingId
                ? 'Active Stay • Order Food & Extra Stuff'
                : 'Step 3 of 4 • Dining & Extra Stuff'}
            </span>
            <h4 className='fw-bold mb-0'>Meals & Extra Room Add-ons</h4>
          </div>
          <button
            onClick={() => navigate(-1)}
            className='btn btn-outline-primary btn-sm rounded-pill px-4 fw-semibold'
          >
            ← Back
          </button>
        </div>
      </div>

      <div className='container my-4'>
        <div className='row g-4'>
          <div className='col-lg-8'>
            <h5 className='fw-bold mb-3'>🍽️ Curated Meals & Dining</h5>
            <div className='d-flex flex-column gap-3 mb-5'>
              {mealsList.map((food) => {
                const qty = foodCart[food.id] || 0;
                const isNonVeg = food.tag === 'Non-Veg';

                return (
                  <div
                    key={food.id}
                    className={`card rounded-4 p-3 clean-card border ${
                      qty > 0
                        ? 'border-primary bg-white shadow'
                        : 'border-light bg-white shadow-sm'
                    }`}
                  >
                    <div className='d-flex align-items-center gap-3 flex-wrap flex-sm-nowrap'>
                      <div
                        className='position-relative flex-shrink-0 rounded-4 overflow-hidden shadow-sm border'
                        style={{ width: '115px', height: '115px' }}
                      >
                        <img
                          src={food.image}
                          alt={food.name}
                          className='w-100 h-100'
                          style={{ objectFit: 'cover' }}
                        />
                      </div>

                      <div className='flex-grow-1'>
                        <div className='d-flex justify-content-between align-items-center mb-1'>
                          <span className='text-uppercase fw-bold text-primary small'>
                            {food.course || 'Meal'}
                          </span>
                          <span
                            className={`badge rounded-pill px-3 py-1 ${
                              isNonVeg
                                ? 'bg-danger bg-opacity-10 text-danger'
                                : 'bg-success bg-opacity-10 text-success'
                            }`}
                          >
                            {food.tag}
                          </span>
                        </div>

                        <h5 className='fw-bold text-dark mb-1'>{food.name}</h5>
                        <p className='text-muted small mb-2'>
                          {food.description}
                        </p>

                        <div className='d-flex justify-content-between align-items-center pt-2 border-top'>
                          <span className='fs-5 fw-bold text-dark'>
                            ₹{food.price}
                          </span>

                          {qty === 0 ? (
                            <button
                              onClick={() =>
                                updateCartQty(setFoodCart, food.id, 1)
                              }
                              className='btn btn-brand-blue btn-sm rounded-pill px-4 py-2'
                            >
                              + Add Meal
                            </button>
                          ) : (
                            <div className='d-inline-flex align-items-center bg-primary bg-opacity-10 rounded-pill p-1 border border-primary'>
                              <button
                                onClick={() =>
                                  updateCartQty(setFoodCart, food.id, -1)
                                }
                                className='btn btn-sm btn-light rounded-circle fw-bold text-primary p-0'
                                style={{ width: '28px', height: '28px' }}
                              >
                                −
                              </button>
                              <span className='px-3 fw-bold text-primary small'>
                                {qty}
                              </span>
                              <button
                                onClick={() =>
                                  updateCartQty(setFoodCart, food.id, 1)
                                }
                                className='btn btn-sm btn-brand-blue rounded-circle fw-bold p-0'
                                style={{ width: '28px', height: '28px' }}
                              >
                                +
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <h5 className='fw-bold mb-3'>🛎️ Extra Stuff & Add-on Services</h5>
            <div className='row g-3'>
              {extrasList.map((extra) => {
                const qty = extraCart[extra.id] || 0;
                return (
                  <div className='col-md-6' key={extra.id}>
                    <div
                      className={`card rounded-4 p-3 h-100 clean-card border ${
                        qty > 0
                          ? 'border-primary shadow'
                          : 'border-light shadow-sm'
                      }`}
                    >
                      <div className='d-flex justify-content-between align-items-start mb-2'>
                        <span className='badge bg-warning bg-opacity-25 text-dark rounded-pill'>
                          {extra.tag || 'Extra Stuff'}
                        </span>
                        <strong className='fs-5 text-primary'>
                          ₹{extra.price}
                        </strong>
                      </div>
                      <h6 className='fw-bold mb-1'>{extra.name}</h6>
                      <p className='text-muted small mb-3'>
                        {extra.description}
                      </p>

                      <div className='mt-auto pt-2 border-top d-flex justify-content-end'>
                        {qty === 0 ? (
                          <button
                            onClick={() =>
                              updateCartQty(setExtraCart, extra.id, 1)
                            }
                            className='btn btn-outline-primary btn-sm rounded-pill px-3 fw-semibold'
                          >
                            + Add Extra Stuff
                          </button>
                        ) : (
                          <div className='d-inline-flex align-items-center bg-primary bg-opacity-10 rounded-pill p-1 border border-primary'>
                            <button
                              onClick={() =>
                                updateCartQty(setExtraCart, extra.id, -1)
                              }
                              className='btn btn-sm btn-light rounded-circle fw-bold text-primary p-0'
                              style={{ width: '26px', height: '26px' }}
                            >
                              −
                            </button>
                            <span className='px-3 fw-bold text-primary small'>
                              {qty}
                            </span>
                            <button
                              onClick={() =>
                                updateCartQty(setExtraCart, extra.id, 1)
                              }
                              className='btn btn-sm btn-brand-blue rounded-circle fw-bold p-0'
                              style={{ width: '26px', height: '26px' }}
                            >
                              +
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className='col-lg-4'>
            <div
              className='card rounded-4 p-4 sticky-top clean-card shadow-sm'
              style={{ top: '95px', zIndex: 1 }}
            >
              <h5 className='fw-bold border-bottom pb-3 mb-3'>
                {existingBookingId
                  ? 'Add-on Order Summary'
                  : 'Combined Bill Summary'}
              </h5>

              {!existingBookingId && (
                <>
                  <div className='small text-muted mb-3 bg-light p-3 rounded-3'>
                    <div>
                      Check-in: <strong>{bookingData.checkIn || 'N/A'}</strong>
                    </div>
                    <div>
                      Check-out:{' '}
                      <strong>{bookingData.checkOut || 'N/A'}</strong>
                    </div>
                    <div>
                      Duration: <strong>{nights} Night(s)</strong> •{' '}
                      <strong>{bookingData.guests} Guest(s)</strong>
                    </div>
                  </div>

                  <h6 className='fw-bold small text-uppercase text-muted'>
                    Rooms
                  </h6>
                  {selectedRooms.map((r) => (
                    <div
                      key={r._id || r.id}
                      className='d-flex justify-content-between small mb-2'
                    >
                      <span className='text-capitalize'>
                        {r.roomtype} (#{r.roomnumber}) × {nights}N
                      </span>
                      <strong>₹{r.price * nights}</strong>
                    </div>
                  ))}
                </>
              )}

              {selectedFoodItems.length > 0 && (
                <>
                  <h6 className='fw-bold small text-uppercase text-primary mt-3'>
                    Added Meals
                  </h6>
                  {selectedFoodItems.map((food) => (
                    <div
                      key={food.id}
                      className='d-flex justify-content-between small mb-2'
                    >
                      <span>
                        {food.name} × {food.quantity}
                      </span>
                      <strong>₹{food.total}</strong>
                    </div>
                  ))}
                </>
              )}

              {selectedExtraItems.length > 0 && (
                <>
                  <h6 className='fw-bold small text-uppercase text-warning mt-3'>
                    Extra Stuff
                  </h6>
                  {selectedExtraItems.map((ext) => (
                    <div
                      key={ext.id}
                      className='d-flex justify-content-between small mb-2'
                    >
                      <span>
                        {ext.name} × {ext.quantity}
                      </span>
                      <strong>₹{ext.total}</strong>
                    </div>
                  ))}
                </>
              )}

              <hr />

              {!existingBookingId && (
                <div className='d-flex justify-content-between small mb-1'>
                  <span className='text-muted'>Rooms Subtotal</span>
                  <span>₹{roomsSubTotal}</span>
                </div>
              )}
              {foodSubTotal > 0 && (
                <div className='d-flex justify-content-between small mb-1'>
                  <span className='text-muted'>Meals Subtotal</span>
                  <span className='fw-semibold text-success'>
                    + ₹{foodSubTotal}
                  </span>
                </div>
              )}
              {extraSubTotal > 0 && (
                <div className='d-flex justify-content-between small mb-1'>
                  <span className='text-muted'>Extra Stuff Subtotal</span>
                  <span className='fw-semibold text-success'>
                    + ₹{extraSubTotal}
                  </span>
                </div>
              )}
              <div className='d-flex justify-content-between small mb-3'>
                <span className='text-muted'>GST (12%)</span>
                <span>₹{gst}</span>
              </div>

              <div className='d-flex justify-content-between align-items-center bg-primary bg-opacity-10 p-3 rounded-3 mb-3'>
                <strong>
                  {existingBookingId ? 'Added to Checkout Bill' : 'Grand Total'}
                </strong>
                <strong className='fs-4 text-primary'>₹{grandTotal}</strong>
              </div>

              <button
                onClick={handleConfirmAndProceed}
                disabled={submittingAddon}
                className='btn btn-brand-blue w-100 py-3 rounded-pill'
              >
                {submittingAddon
                  ? 'Adding to Stay...'
                  : existingBookingId
                    ? 'Add to My Stay Bill →'
                    : 'Proceed to Guest & Payment →'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderFood;
