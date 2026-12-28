import express from 'express';
import { cancelBooking, getMyBookings } from '../controllers/MyBookingController.js';
import { UserAuth } from '../middleware/UserAuth.js'; // अपने सही पाथ के अनुसार इम्पोर्ट करें

const router = express.Router();

// UserAuth जोड़ने से req.user._id मिलेगा
router.get('/my-bookings', UserAuth, getMyBookings);
router.put('/cancel/:id', UserAuth, cancelBooking);

export default router;
