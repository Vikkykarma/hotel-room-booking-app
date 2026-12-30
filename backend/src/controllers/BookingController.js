import BookingModel from '../models/BookingModel.js';
import RoomModel from '../models/RoomModel.js';

// QR Scan + Payment Screenshot ke saath Direct Room Booking
export const RoomBooking = async (req, res) => {
    try {
        const { bookingPayload, paidNowAmount } = req.body;

        if (!bookingPayload?.paymentScreenshot) {
            return res.status(400).json({
                success: false,
                message: 'QR payment ke baad payment screenshot upload karna anivarya hai.',
            });
        }

        const grandTotal = Number(bookingPayload?.totalAmount || 0);
        const paidAmount = Math.min(grandTotal, Number(paidNowAmount || 0));

        if (!paidAmount || paidAmount <= 0 || grandTotal <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Valid advance ya full payment amount enter karein.',
            });
        }

        if (!Array.isArray(bookingPayload?.rooms) || bookingPayload.rooms.length === 0) {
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

        const dueAmount = Math.max(0, grandTotal - paidAmount);
        const qrTxnId = `QR-${Date.now().toString().slice(-6)}`;

        const newBooking = await BookingModel.create({
            ...bookingPayload,
            userId: req.user?._id || bookingPayload?.userId || null,
            paidAmount,
            dueAmount,
            paymentMethod: 'UPI / QR',
            paymentStatus: 'Pending', // Admin screenshot verify karke Paid/Partial mark karega
            paymentId: qrTxnId,
            paymentHistory: [
                {
                    transactionId: qrTxnId,
                    orderId: 'QR-SCAN',
                    amount: paidAmount,
                    method: 'UPI / QR Scan',
                    note: 'QR Scan Payment (Screenshot Attached)',
                    paidAt: new Date(),
                },
            ],
            bookingStatus: 'Confirmed',
        });

        await RoomModel.updateMany(
            { _id: { $in: bookingPayload.rooms } },
            { $set: { isavailable: false } }
        );

        const populatedBooking = await BookingModel.findById(newBooking._id).populate('rooms');

        return res.status(201).json({
            success: true,
            message: 'QR Payment Screenshot submitted & Room Booked successfully!',
            booking: populatedBooking,
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// Check-In ke baad existing booking me Food ya Extra Stuff add karne ke liye
export const AddAddonToBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const { foodItems = [], extraItems = [] } = req.body;

        const booking = await BookingModel.findById(id).populate('rooms');
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found.' });
        }

        if (
            booking.bookingStatus === 'Cancelled' ||
            booking.bookingStatus === 'Checked-Out'
        ) {
            return res.status(400).json({
                message: 'Cannot add items to a cancelled or checked-out booking.',
            });
        }

        if (Array.isArray(foodItems) && foodItems.length > 0) {
            foodItems.forEach((newItem) => {
                const qty = Number(newItem.quantity || 1);
                const price = Number(newItem.price || 0);
                const existing = booking.foodItems.find((f) => f.name === newItem.name);
                if (existing) {
                    existing.quantity += qty;
                    existing.total = existing.quantity * existing.price;
                } else {
                    booking.foodItems.push({
                        id: newItem.id || newItem._id || '',
                        name: newItem.name,
                        price,
                        quantity: qty,
                        total: price * qty,
                        tag: newItem.tag || '',
                        course: newItem.course || '',
                    });
                }
            });
        }

        if (Array.isArray(extraItems) && extraItems.length > 0) {
            extraItems.forEach((newExt) => {
                const qty = Number(newExt.quantity || 1);
                const price = Number(newExt.price || 0);
                const existing = booking.extraItems.find(
                    (e) => e.name === newExt.name
                );
                if (existing) {
                    existing.quantity += qty;
                    existing.total = existing.quantity * existing.price;
                } else {
                    booking.extraItems.push({
                        id: newExt.id || newExt._id || '',
                        name: newExt.name,
                        price,
                        quantity: qty,
                        total: price * qty,
                    });
                }
            });
        }

        const roomsTotal = booking.rooms.reduce(
            (sum, r) => sum + Number(r.price || 0) * Number(booking.nights || 1),
            0
        );
        const foodsTotal = booking.foodItems.reduce(
            (sum, f) => sum + Number(f.total || 0),
            0
        );
        const extrasTotal = booking.extraItems.reduce(
            (sum, e) => sum + Number(e.total || 0),
            0
        );

        const updatedSubTotal = roomsTotal + foodsTotal + extrasTotal;
        const updatedGst = Math.round(updatedSubTotal * 0.12);
        const updatedGrandTotal = updatedSubTotal + updatedGst;
        const paidSoFar = Number(booking.paidAmount || 0);
        const updatedDue = Math.max(0, updatedGrandTotal - paidSoFar);

        booking.subTotal = updatedSubTotal;
        booking.gst = updatedGst;
        booking.totalAmount = updatedGrandTotal;
        booking.dueAmount = updatedDue;

        if (updatedDue > 0 && paidSoFar > 0) {
            booking.paymentStatus = 'Partial';
        } else if (updatedDue > 0 && paidSoFar === 0) {
            booking.paymentStatus = 'Pending';
        }

        await booking.save();

        return res.status(200).json({
            message: 'Items added to your stay bill! Total updated for checkout.',
            booking,
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

// Booking Cancel karne ke liye
export const CancelBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const booking = await BookingModel.findById(id);

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found.' });
        }
        if (booking.bookingStatus === 'Cancelled') {
            return res
                .status(400)
                .json({ message: 'This booking is already cancelled.' });
        }
        if (booking.bookingStatus === 'Checked-Out') {
            return res
                .status(400)
                .json({ message: 'Completed bookings cannot be cancelled.' });
        }

        booking.bookingStatus = 'Cancelled';
        if (booking.paymentStatus === 'Paid') {
            booking.paymentStatus = 'Pending';
        }
        await booking.save();

        if (booking.rooms && booking.rooms.length > 0) {
            await RoomModel.updateMany(
                { _id: { $in: booking.rooms } },
                { $set: { isavailable: true } }
            );
        }

        const updatedBooking = await BookingModel.findById(booking._id).populate(
            'rooms'
        );

        return res.status(200).json({
            message: 'Booking cancelled successfully.',
            booking: updatedBooking,
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

// Checkout karne ke liye
export const CheckoutBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const booking = await BookingModel.findById(id);

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found.' });
        }
        if (booking.bookingStatus === 'Cancelled') {
            return res.status(400).json({ message: 'Cancelled booking cannot be checked out.' });
        }

        const due =
            booking.dueAmount !== undefined
                ? Number(booking.dueAmount)
                : Math.max(0, Number(booking.totalAmount || 0) - Number(booking.paidAmount || 0));

        if (due > 0) {
            return res.status(400).json({
                message: `Please clear remaining due of ₹${due} before checkout.`,
            });
        }

        booking.bookingStatus = 'Checked-Out';
        booking.checkedOutAt = new Date();
        await booking.save();

        if (booking.rooms && booking.rooms.length > 0) {
            await RoomModel.updateMany(
                { _id: { $in: booking.rooms } },
                { $set: { isavailable: true } }
            );
        }

        const updatedBooking = await BookingModel.findById(booking._id).populate('rooms');

        return res.status(200).json({
            message: 'Checked-Out successfully! Thank you for staying with us.',
            booking: updatedBooking,
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};
