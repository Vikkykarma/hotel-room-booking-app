import Razorpay from 'razorpay';
import crypto from 'crypto';
import BookingModel from '../models/BookingModel.js';
import RoomModel from '../models/RoomModel.js';

export const createRazorpayOrder = async (req, res) => {
    try {
        const razorpay = new Razorpay({
            key_id: process.env.RZPAPIKEY,
            key_secret: process.env.RZPAPISECRET,
        });

        const { amount } = req.body;
        if (!amount || Number(amount) <= 0) {
            return res
                .status(400)
                .json({ success: false, message: 'Invalid payable amount.' });
        }

        const options = {
            amount: Math.round(Number(amount) * 100),
            currency: 'INR',
            receipt: `receipt_${Date.now()}`,
        };

        const order = await razorpay.orders.create(options);
        res.status(200).json({ success: true, order });
    } catch (error) {
        console.error('Order Creation Error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const verifyPaymentAndBook = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            bookingPayload,
            paidNowAmount,
        } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({
                success: false,
                message: 'Payment verification details missing. Payment is mandatory to book.',
            });
        }

        const sign = `${razorpay_order_id}|${razorpay_payment_id}`;
        const expectedSign = crypto
            .createHmac('sha256', process.env.RZPAPISECRET)
            .update(sign)
            .digest('hex');

        if (razorpay_signature !== expectedSign) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment signature! Booking rejected.',
            });
        }

        const grandTotal = Number(bookingPayload?.totalAmount || 0);
        const paidAmount = Math.min(
            grandTotal,
            Number(paidNowAmount ?? grandTotal)
        );

        // Ensure user has paid at least some valid amount (> 0)
        if (!paidAmount || paidAmount <= 0 || grandTotal <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Minimum advance or full payment is required to confirm booking.',
            });
        }

        if (
            !bookingPayload?.rooms ||
            !Array.isArray(bookingPayload.rooms) ||
            bookingPayload.rooms.length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please select at least one room.',
            });
        }

        const selectedRooms = await RoomModel.find({
            _id: { $in: bookingPayload.rooms },
        });
        if (selectedRooms.length !== bookingPayload.rooms.length) {
            return res.status(404).json({
                success: false,
                message: 'One or more selected rooms were not found.',
            });
        }

        const unavailableRoom = selectedRooms.find((r) => r.isavailable === false);
        if (unavailableRoom) {
            return res.status(400).json({
                success: false,
                message: `Room #${unavailableRoom.roomnumber} is no longer available.`,
            });
        }

        const totalCapacity = selectedRooms.reduce(
            (sum, r) => sum + (parseInt(r.capacity, 10) || 2),
            0
        );
        if (Number(bookingPayload.guestsCount) > totalCapacity) {
            return res.status(400).json({
                success: false,
                message: `Selected room(s) support maximum ${totalCapacity} guests, but you selected ${bookingPayload.guestsCount} guests.`,
            });
        }

        const formattedFoodItems = Array.isArray(bookingPayload?.foodItems)
            ? bookingPayload.foodItems.map((item) => ({
                id: item.id || item._id || '',
                name: item.name,
                price: Number(item.price || 0),
                quantity: Number(item.quantity || 1),
                total: Number(
                    item.total || Number(item.price || 0) * Number(item.quantity || 1)
                ),
                tag: item.tag || '',
                course: item.course || '',
            }))
            : [];

        const formattedExtraItems = Array.isArray(bookingPayload?.extraItems)
            ? bookingPayload.extraItems.map((item) => ({
                id: item.id || item._id || '',
                name: item.name,
                price: Number(item.price || 0),
                quantity: Number(item.quantity || 1),
                total: Number(
                    item.total || Number(item.price || 0) * Number(item.quantity || 1)
                ),
            }))
            : [];

        const dueAmount = Math.max(0, grandTotal - paidAmount);
        const computedStatus = dueAmount === 0 ? 'Paid' : 'Partial';

        const newBooking = await BookingModel.create({
            ...bookingPayload,
            userId: req.user?._id || bookingPayload?.userId || null,
            foodItems: formattedFoodItems,
            extraItems: formattedExtraItems,
            paidAmount,
            dueAmount,
            paymentStatus: computedStatus,
            paymentId: razorpay_payment_id,
            paymentScreenshot: bookingPayload?.paymentScreenshot || '',
            paymentHistory: [
                {
                    transactionId: razorpay_payment_id,
                    orderId: razorpay_order_id,
                    amount: paidAmount,
                    method: bookingPayload?.paymentMethod || 'Razorpay Online',
                    note:
                        dueAmount > 0 ? 'Partial Advance Payment' : 'Full Booking Payment',
                    paidAt: new Date(),
                },
            ],
            bookingStatus: 'Confirmed',
        });

        if (bookingPayload?.rooms?.length > 0) {
            await RoomModel.updateMany(
                { _id: { $in: bookingPayload.rooms } },
                { $set: { isavailable: false } }
            );
        }

        const populatedBooking = await BookingModel.findById(
            newBooking._id
        ).populate('rooms');

        res.status(201).json({
            success: true,
            message:
                dueAmount > 0
                    ? `Advance ₹${paidAmount} verified & Room Booked! Remaining ₹${dueAmount} due at checkout.`
                    : 'Full Payment Verified & Room Booked!',
            booking: populatedBooking,
        });
    } catch (error) {
        console.error('Verify Error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// User Dashboard se checkout ke waqt bache hue (Due) paise pay karne ke liye
export const verifyDuePayment = async (req, res) => {
    try {
        const {
            bookingId,
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            paidNowAmount,
        } = req.body;

        if (
            !bookingId ||
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                success: false,
                message: 'Payment verification details missing.',
            });
        }

        const sign = `${razorpay_order_id}|${razorpay_payment_id}`;
        const expectedSign = crypto
            .createHmac('sha256', process.env.RZPAPISECRET)
            .update(sign)
            .digest('hex');

        if (razorpay_signature !== expectedSign) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment signature!',
            });
        }

        const booking = await BookingModel.findById(bookingId);
        if (!booking) {
            return res
                .status(404)
                .json({ success: false, message: 'Booking not found.' });
        }

        const addedPayment = Number(paidNowAmount || booking.dueAmount || 0);
        if (!addedPayment || addedPayment <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment amount.',
            });
        }

        const updatedPaid = Math.min(
            Number(booking.totalAmount),
            Number(booking.paidAmount || 0) + addedPayment
        );
        const updatedDue = Math.max(0, Number(booking.totalAmount) - updatedPaid);

        booking.paidAmount = updatedPaid;
        booking.dueAmount = updatedDue;
        booking.paymentId = razorpay_payment_id;
        booking.paymentStatus = updatedDue === 0 ? 'Paid' : 'Partial';
        if (booking.paymentMethod === 'Pay at Hotel') {
            booking.paymentMethod = 'UPI / QR';
        }

        // Payment history me transaction detail save karein
        if (!Array.isArray(booking.paymentHistory)) {
            booking.paymentHistory = [];
        }
        booking.paymentHistory.push({
            transactionId: razorpay_payment_id,
            orderId: razorpay_order_id,
            amount: addedPayment,
            method: 'Razorpay Checkout',
            note: 'Checkout Due Settlement',
            paidAt: new Date(),
        });
        booking.markModified('paymentHistory');

        // Poora payment clear hote hi booking ko Checked-Out karein aur rooms free karein
        if (updatedDue === 0) {
            booking.bookingStatus = 'Checked-Out';
            booking.checkedOutAt = new Date();
            if (booking.rooms && booking.rooms.length > 0) {
                await RoomModel.updateMany(
                    { _id: { $in: booking.rooms } },
                    { $set: { isavailable: true } }
                );
            }
        }

        await booking.save();

        const populatedBooking = await BookingModel.findById(booking._id).populate(
            'rooms'
        );

        return res.status(200).json({
            success: true,
            message:
                updatedDue === 0
                    ? 'Checkout payment verified! Booking Checked-Out & rooms are now available.'
                    : 'Partial payment verified!',
            booking: populatedBooking,
        });
    } catch (error) {
        console.error('Due Payment Verify Error:', error);
        return res.status(500).json({ success: false, message: error.message });
    }
};
