import api from '../api/axios';

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existingScript = document.getElementById('razorpay-checkout-js');
    if (existingScript) {
      existingScript.remove();
    }
    const script = document.createElement('script');
    script.id = 'razorpay-checkout-js';
    script.src = [
      'https://',
      'checkout.',
      'razorpay.com',
      '/v1/checkout.js',
    ].join('');
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const HandleRazorPayment = async (bookingPayload, navigate, payableAmount) => {
  try {
    const isScriptLoaded = await loadRazorpayScript();
    if (!isScriptLoaded || !window.Razorpay) {
      alert(
        'Razorpay SDK load nahi ho paya. Apna internet connection check karein.'
      );
      return;
    }

    const amountToCharge = Number(payableAmount || bookingPayload.totalAmount);

    const { data } = await api.post('/booking/create-order', {
      amount: amountToCharge,
    });

    const options = {
      key: process.env.REACT_APP_RAZORPAY_KEY_ID,
      amount: data.order.amount,
      currency: 'INR',
      name: 'RoyalStay Hotels',
      description:
        amountToCharge < bookingPayload.totalAmount
          ? `Partial Advance Payment (₹${amountToCharge} of ₹${bookingPayload.totalAmount})`
          : 'Full Room & Dining Booking Payment',
      order_id: data.order.id,
      handler: async function (response) {
        try {
          const verifyRes = await api.post('/booking/verify-payment', {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            bookingPayload,
            paidNowAmount: amountToCharge,
          });

          alert(verifyRes.data.message);
          localStorage.setItem('booking_updated', Date.now().toString());
          if (navigate) {
            navigate('/userdashboard', {
              state: { booking: verifyRes.data.booking },
            });
          }
        } catch (verifyErr) {
          alert(
            verifyErr.response?.data?.message || 'Payment verification failed!'
          );
        }
      },
      prefill: {
        name: bookingPayload.guestDetails.fullName,
        email: bookingPayload.guestDetails.email,
        contact: bookingPayload.guestDetails.phone,
      },
      theme: {
        color: '#0d6efd',
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  } catch (err) {
    console.error('Payment Error:', err.response?.data || err);
    alert(
      err.response?.data?.message ||
        err.message ||
        'Payment initialization failed!'
    );
  }
};

export const HandleCheckoutDuePayment = async (booking, onSuccessCallback) => {
  try {
    const isScriptLoaded = await loadRazorpayScript();
    if (!isScriptLoaded || !window.Razorpay) {
      alert('Razorpay SDK loading error. Check your internet connection');
      return;
    }

    const dueAmount =
      booking.dueAmount !== undefined
        ? Number(booking.dueAmount)
        : Math.max(
            0,
            Number(booking.totalAmount || 0) - Number(booking.paidAmount || 0)
          );

    if (dueAmount <= 0) {
      alert('No due amount remaining for this booking.');
      return;
    }

    const { data } = await api.post('/booking/create-order', {
      amount: dueAmount,
    });

    const options = {
      key: process.env.REACT_APP_RAZORPAY_KEY_ID,
      amount: data.order.amount,
      currency: 'INR',
      name: 'RoyalStay Hotels',
      description: `Checkout Due Settlement (#${booking._id
        ?.slice(-6)
        .toUpperCase()})`,
      order_id: data.order.id,
      handler: async function (response) {
        try {
          const verifyRes = await api.post('/booking/verify-due-payment', {
            bookingId: booking._id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            paidNowAmount: dueAmount,
          });

          alert(verifyRes.data.message);
          localStorage.setItem('booking_updated', Date.now().toString());
          if (onSuccessCallback) {
            onSuccessCallback(verifyRes.data.booking);
          }
        } catch (verifyErr) {
          alert(
            verifyErr.response?.data?.message ||
              'Checkout payment verification failed!'
          );
        }
      },
      prefill: {
        name: booking.guestDetails?.fullName || '',
        email: booking.guestDetails?.email || '',
        contact: booking.guestDetails?.phone || '',
      },
      theme: {
        color: '#0d6efd',
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  } catch (err) {
    alert(
      err.response?.data?.message || 'Failed to initiate checkout payment.'
    );
  }
};

export default HandleRazorPayment;
