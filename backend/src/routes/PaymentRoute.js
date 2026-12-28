import express from 'express';
import {
    createRazorpayOrder,
    verifyPaymentAndBook,
    verifyDuePayment,
} from '../controllers/PaymentController.js';
import { OptionalUserAuth } from '../middleware/UserAuth.js';

const router = express.Router();

router.post('/booking/create-order', createRazorpayOrder);
router.post(
    '/booking/verify-payment',
    OptionalUserAuth,
    verifyPaymentAndBook
);
router.post('/booking/verify-due-payment', OptionalUserAuth, verifyDuePayment);

export default router;
