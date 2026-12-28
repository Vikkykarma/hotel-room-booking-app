import express from 'express';
import {
    RoomBooking,
    AddAddonToBooking,
    CancelBooking,
    CheckoutBooking,
} from '../controllers/BookingController.js';
import { OptionalUserAuth } from '../middleware/UserAuth.js';

const router = express.Router();

router.post('/roombooking', OptionalUserAuth, RoomBooking);
router.patch('/add-addons/:id', AddAddonToBooking);
router.patch('/cancel-booking/:id', CancelBooking);
router.patch('/checkout/:id', CheckoutBooking);

export default router;
