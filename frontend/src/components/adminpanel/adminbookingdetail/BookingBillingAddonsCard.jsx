import React, { useState } from 'react';
import { getMediaUrl } from '../MediaHelper';

const BookingBillingAddonsCard = ({
  booking,
  catalog = [],
  isBookingClosed,
  recordingPayment,
  addingAddons,
  onRecordPayment,
  onAddCatalogItems,
  onAddCustomItem,
  onPreviewScreenshot,
}) => {
  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    method: 'Cash at Desk',
    reference: '',
    note: '',
  });

  const [addonCart, setAddonCart] = useState({});
  const [customItem, setCustomItem] = useState({
    type: 'meal',
    name: '',
    price: '',
    quantity: 1,
    tag: 'Veg',
  });

  const paidAmt = Number(booking.paidAmount || 0);
  const dueAmt =
    booking.dueAmount !== undefined
      ? Number(booking.dueAmount)
      : Math.max(0, Number(booking.totalAmount || 0) - paidAmt);

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    const ok = await onRecordPayment(paymentForm);
    if (ok) {
      setPaymentForm({
        amount: '',
        method: 'Cash at Desk',
        reference: '',
        note: '',
      });
    }
  };

  const updateQty = (itemId, delta) => {
    setAddonCart((prev) => {
      const next = (prev[itemId] || 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: next };
    });
  };

  const handleCatalogSubmit = async () => {
    const ok = await onAddCatalogItems(addonCart);
    if (ok) setAddonCart({});
  };

  const handleCustomSubmit = async (e) => {
    e.preventDefault();
    const ok = await onAddCustomItem(customItem);
    if (ok) {
      setCustomItem({
        type: customItem.type,
        name: '',
        price: '',
        quantity: 1,
        tag: customItem.type === 'meal' ? 'Veg' : 'Extra Service',
      });
    }
  };

  return (
    <>
      {/* Billing & Offline Payment Card */}
      <div className='card rounded-4 border-0 shadow-sm p-4 mb-4 bg-white'>
        <h5 className='fw-bold border-bottom pb-3 mb-3'>
          💳 Billing & Checkout Summary
        </h5>
        <div className='d-flex justify-content-between small mb-2'>
          <span className='text-muted'>Subtotal</span>
          <strong>₹{booking.subTotal}</strong>
        </div>
        <div className='d-flex justify-content-between small mb-3'>
          <span className='text-muted'>GST (12%)</span>
          <strong>₹{booking.gst}</strong>
        </div>
        <div className='p-3 rounded-4 bg-primary bg-opacity-10 border border-primary border-opacity-25'>
          <div className='d-flex justify-content-between align-items-center mb-1'>
            <span className='fw-semibold'>Grand Total</span>
            <strong className='fs-4 text-primary'>
              ₹{booking.totalAmount}
            </strong>
          </div>
          <div className='d-flex justify-content-between small'>
            <span className='text-success fw-semibold'>Paid: ₹{paidAmt}</span>
            <span className='text-danger fw-bold'>
              Due at Checkout: ₹{dueAmt}
            </span>
          </div>
        </div>

        {/* Record Cash / Offline Payment Form */}
        {dueAmt > 0 && booking.bookingStatus !== 'Cancelled' && (
          <form
            onSubmit={handlePaymentSubmit}
            className='mt-3 p-3 rounded-4 bg-success bg-opacity-10 border border-success border-opacity-25'
          >
            <div className='d-flex justify-content-between align-items-center mb-2'>
              <h6 className='fw-bold small text-success mb-0'>
                💵 Receive Cash / Desk Payment
              </h6>
              <button
                type='button'
                onClick={() =>
                  setPaymentForm({ ...paymentForm, amount: dueAmt })
                }
                className='btn btn-link btn-sm p-0 text-success fw-bold text-decoration-none'
                style={{ fontSize: '11px' }}
              >
                Fill Full Due (₹{dueAmt})
              </button>
            </div>

            <div className='row g-2'>
              <div className='col-6'>
                <input
                  type='number'
                  min={1}
                  max={dueAmt}
                  className='form-control form-control-sm'
                  placeholder={`Amount (Max ₹${dueAmt})`}
                  value={paymentForm.amount}
                  onChange={(e) =>
                    setPaymentForm({ ...paymentForm, amount: e.target.value })
                  }
                  required
                />
              </div>
              <div className='col-6'>
                <select
                  className='form-select form-select-sm'
                  value={paymentForm.method}
                  onChange={(e) =>
                    setPaymentForm({ ...paymentForm, method: e.target.value })
                  }
                >
                  <option value='Cash at Desk'>Cash at Desk</option>
                  <option value='UPI / QR'>UPI / QR</option>
                  <option value='Card Payment'>Card / POS</option>
                </select>
              </div>
              <div className='col-6'>
                <input
                  type='text'
                  className='form-control form-control-sm'
                  placeholder='Ref / Receipt No. (Opt.)'
                  value={paymentForm.reference}
                  onChange={(e) =>
                    setPaymentForm({
                      ...paymentForm,
                      reference: e.target.value,
                    })
                  }
                />
              </div>
              <div className='col-6'>
                <input
                  type='text'
                  className='form-control form-control-sm'
                  placeholder='Note (e.g. Advance / Final)'
                  value={paymentForm.note}
                  onChange={(e) =>
                    setPaymentForm({ ...paymentForm, note: e.target.value })
                  }
                />
              </div>
            </div>

            <button
              type='submit'
              disabled={recordingPayment}
              className='btn btn-success btn-sm w-100 rounded-pill mt-3 fw-semibold'
            >
              {recordingPayment
                ? 'Recording Payment...'
                : '✓ Record Received Payment'}
            </button>
          </form>
        )}

        {booking.paymentScreenshot && (
          <button
            type='button'
            onClick={() =>
              onPreviewScreenshot(getMediaUrl(booking.paymentScreenshot))
            }
            className='btn btn-sm btn-outline-info rounded-pill mt-3 fw-semibold'
          >
            🖼️ View Payment Screenshot Proof
          </button>
        )}
      </div>

      {/* Add Food or Extra Stuff Card */}
      <div className='card rounded-4 border-0 shadow-sm p-4 bg-white'>
        <h5 className='fw-bold mb-1'>➕ Add Food or Extra Stuff</h5>
        <p className='text-muted small mb-3'>
          Add meals or extra room services to this booking. GST & checkout due
          will update automatically.
        </p>

        {isBookingClosed ? (
          <div className='alert alert-secondary small mb-0'>
            This booking is <strong>{booking.bookingStatus}</strong>. New items
            cannot be added.
          </div>
        ) : (
          <>
            {catalog.length > 0 && (
              <div className='mb-4'>
                <label className='form-label small fw-bold text-uppercase text-muted'>
                  Select from Hotel Menu & Extras
                </label>
                <div
                  className='d-flex flex-column gap-2 pe-1'
                  style={{ maxHeight: '260px', overflowY: 'auto' }}
                >
                  {catalog.map((item) => {
                    const qty = addonCart[item._id] || 0;
                    return (
                      <div
                        key={item._id}
                        className={`p-2 px-3 rounded-3 border d-flex justify-content-between align-items-center ${
                          qty > 0
                            ? 'border-primary bg-primary bg-opacity-10'
                            : 'bg-light'
                        }`}
                      >
                        <div>
                          <div className='fw-bold small'>{item.name}</div>
                          <div
                            className='text-muted'
                            style={{ fontSize: '11px' }}
                          >
                            {item.type === 'meal' ? 'Meal' : 'Extra'} • ₹
                            {item.price}
                          </div>
                        </div>

                        <div className='d-flex align-items-center gap-2'>
                          <button
                            type='button'
                            onClick={() => updateQty(item._id, -1)}
                            className='btn btn-sm btn-light border rounded-circle p-0 fw-bold'
                            style={{ width: '26px', height: '26px' }}
                          >
                            −
                          </button>
                          <span className='fw-bold small'>{qty}</span>
                          <button
                            type='button'
                            onClick={() => updateQty(item._id, 1)}
                            className='btn btn-sm btn-primary rounded-circle p-0 fw-bold'
                            style={{ width: '26px', height: '26px' }}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {Object.keys(addonCart).length > 0 && (
                  <button
                    type='button'
                    disabled={addingAddons}
                    onClick={handleCatalogSubmit}
                    className='btn btn-brand-blue w-100 rounded-pill py-2 mt-3 fw-semibold'
                  >
                    {addingAddons
                      ? 'Adding Items...'
                      : 'Add Selected Items to Booking Bill'}
                  </button>
                )}
              </div>
            )}

            <form
              onSubmit={handleCustomSubmit}
              className='p-3 rounded-4 bg-light border'
            >
              <h6 className='fw-bold small text-primary mb-2'>
                Or Add Custom Food / Extra Item
              </h6>
              <div className='row g-2'>
                <div className='col-5'>
                  <select
                    className='form-select form-select-sm'
                    value={customItem.type}
                    onChange={(e) =>
                      setCustomItem({ ...customItem, type: e.target.value })
                    }
                  >
                    <option value='meal'>Food / Meal</option>
                    <option value='extra'>Extra Stuff</option>
                  </select>
                </div>
                <div className='col-7'>
                  <input
                    type='text'
                    className='form-control form-control-sm'
                    placeholder='Item name (e.g. Tea, Extra Bed)'
                    value={customItem.name}
                    onChange={(e) =>
                      setCustomItem({ ...customItem, name: e.target.value })
                    }
                    required
                  />
                </div>
                <div className='col-6'>
                  <input
                    type='number'
                    min={1}
                    className='form-control form-control-sm'
                    placeholder='Price (₹)'
                    value={customItem.price}
                    onChange={(e) =>
                      setCustomItem({ ...customItem, price: e.target.value })
                    }
                    required
                  />
                </div>
                <div className='col-6'>
                  <input
                    type='number'
                    min={1}
                    className='form-control form-control-sm'
                    placeholder='Qty'
                    value={customItem.quantity}
                    onChange={(e) =>
                      setCustomItem({ ...customItem, quantity: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
              <button
                type='submit'
                disabled={addingAddons}
                className='btn btn-dark btn-sm w-100 rounded-pill mt-3 fw-semibold'
              >
                {addingAddons ? 'Adding...' : '+ Add Custom Item to Bill'}
              </button>
            </form>
          </>
        )}
      </div>
    </>
  );
};

export default BookingBillingAddonsCard;
