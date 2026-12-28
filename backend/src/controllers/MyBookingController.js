import BookingModel from '../models/BookingModel.js';
import RoomModel from '../models/RoomModel.js';

export const getMyBookings = async (req, res) => {
    try {
        if (!req.user?._id) {
            return res
                .status(401)
                .json({ success: false, message: 'Unauthorized: Please login first' });
        }

        // userId ya user ke registered email dono se bookings fetch karein taaki admin update ke baad kabhi gayab na ho
        const query = req.user.email
            ? {
                $or: [
                    { userId: req.user._id },
                    { 'guestDetails.email': req.user.email.toLowerCase() },
                ],
            }
            : { userId: req.user._id };

        const bookings = await BookingModel.find(query)
            .populate('rooms')
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, bookings });
    } catch (error) {
        console.error('getMyBookings Error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const cancelBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const booking = await BookingModel.findByIdAndUpdate(
            id,
            { bookingStatus: 'Cancelled' },
            { returnDocument: 'after' }
        ).populate('rooms');

        if (!booking) {
            return res
                .status(404)
                .json({ success: false, message: 'Booking not found' });
        }

        if (booking.rooms?.length > 0) {
            await RoomModel.updateMany(
                { _id: { $in: booking.rooms } },
                { $set: { isavailable: true } }
            );
        }

        res.status(200).json({
            success: true,
            message: 'Booking cancelled and rooms freed!',
            booking,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
