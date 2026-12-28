import React from 'react';

const BookingOrdersHistoryCard = ({ booking }) => {
  const formatDateTime = (d) =>
    d
      ? new Date(d).toLocaleString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : 'N/A';

  return (
    <>
      {/* Ordered Food & Extra Stuff Table */}
      <div className='card rounded-4 border-0 shadow-sm p-4 mb-4 bg-white'>
        <h5 className='fw-bold mb-3'>
          🍽️ Ordered Food & Extra Stuff on This Booking
        </h5>
        {booking.foodItems?.length === 0 && booking.extraItems?.length === 0 ? (
          <p className='text-muted small mb-0'>
            No food or extra stuff added yet. Use the right panel to add items.
          </p>
        ) : (
          <div className='table-responsive border rounded-3'>
            <table className='table table-sm mb-0 small align-middle'>
              <thead className='bg-light'>
                <tr>
                  <th className='ps-3'>Item Name</th>
                  <th>Category</th>
                  <th>Rate</th>
                  <th>Qty</th>
                  <th className='pe-3 text-end'>Total</th>
                </tr>
              </thead>
              <tbody>
                {booking.foodItems?.map((f, idx) => (
                  <tr key={`food-${idx}`}>
                    <td className='ps-3 fw-semibold'>{f.name}</td>
                    <td>
                      <span className='badge bg-success bg-opacity-10 text-success'>
                        Food / Meal
                      </span>
                    </td>
                    <td>₹{f.price}</td>
                    <td>× {f.quantity}</td>
                    <td className='pe-3 text-end fw-bold'>₹{f.total}</td>
                  </tr>
                ))}
                {booking.extraItems?.map((e, idx) => (
                  <tr key={`extra-${idx}`}>
                    <td className='ps-3 fw-semibold'>{e.name}</td>
                    <td>
                      <span className='badge bg-warning bg-opacity-25 text-dark'>
                        Extra Stuff
                      </span>
                    </td>
                    <td>₹{e.price}</td>
                    <td>× {e.quantity}</td>
                    <td className='pe-3 text-end fw-bold'>₹{e.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Payment Transactions History */}
      <div className='card rounded-4 border-0 shadow-sm p-4 bg-white'>
        <h5 className='fw-bold text-success mb-3'>
          🧾 Payment Transactions History
        </h5>
        {booking.paymentHistory?.length > 0 ? (
          <div className='table-responsive border rounded-3'>
            <table className='table table-sm mb-0 small'>
              <thead className='bg-light'>
                <tr>
                  <th className='ps-3'>Date & Time</th>
                  <th>Transaction ID</th>
                  <th>Note / Method</th>
                  <th className='pe-3 text-end'>Amount</th>
                </tr>
              </thead>
              <tbody>
                {booking.paymentHistory.map((txn, idx) => (
                  <tr key={idx}>
                    <td className='ps-3'>{formatDateTime(txn.paidAt)}</td>
                    <td className='font-monospace fw-semibold'>
                      {txn.transactionId}
                    </td>
                    <td>
                      {txn.note} ({txn.method})
                    </td>
                    <td className='pe-3 text-end fw-bold text-success'>
                      ₹{txn.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className='text-muted small mb-0'>
            {booking.paymentId
              ? `Transaction ID: ${booking.paymentId}`
              : 'No payment transactions recorded yet.'}
          </p>
        )}
      </div>
    </>
  );
};

export default BookingOrdersHistoryCard;
