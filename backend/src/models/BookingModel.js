import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        rooms: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Rooms',
                required: true,
            },
        ],
        foodItems: [
            {
                id: { type: String },
                name: { type: String, required: true },
                price: { type: Number, required: true },
                quantity: { type: Number, required: true, default: 1 },
                total: { type: Number, required: true },
                tag: { type: String, default: '' },
                course: { type: String, default: '' },
            },
        ],
        extraItems: [
            {
                id: { type: String },
                name: { type: String, required: true },
                price: { type: Number, required: true },
                quantity: { type: Number, required: true, default: 1 },
                total: { type: Number, required: true },
            },
        ],
        guestDetails: {
            fullName: { type: String, required: true, trim: true },
            email: { type: String, required: true, lowercase: true, trim: true },
            phone: { type: String, required: true, trim: true },
            idType: { type: String, default: 'Aadhaar Card' },
            idNumber: { type: String, default: '' },
            specialRequest: { type: String, default: '' },
        },
        checkIn: { type: Date, required: true },
        checkOut: { type: Date, required: true },
        checkedOutAt: { type: Date, default: null },
        nights: { type: Number, required: true },
        guestsCount: { type: Number, required: true },

        subTotal: { type: Number, required: true },
        gst: { type: Number, required: true },
        totalAmount: { type: Number, required: true },
        paidAmount: { type: Number, default: 0 },
        dueAmount: { type: Number, default: 0 },

        paymentMethod: {
            type: String,
            enum: ['Pay at Hotel', 'UPI / QR', 'Card Payment', 'Partial Payment'],
            default: 'Pay at Hotel',
        },
        paymentStatus: {
            type: String,
            enum: ['Pending', 'Partial', 'Paid', 'Failed'],
            default: 'Pending',
        },
        paymentId: { type: String, default: '' },
        paymentScreenshot: { type: String, default: '' },

        // Saare transactions ka complete record (Advance + Checkout)
        paymentHistory: [
            {
                transactionId: { type: String, required: true },
                orderId: { type: String, default: '' },
                amount: { type: Number, required: true },
                method: { type: String, default: 'Razorpay' },
                note: { type: String, default: 'Booking Payment' },
                paidAt: { type: Date, default: Date.now },
            },
        ],

        bookingStatus: {
            type: String,
            enum: ['Confirmed', 'Checked-In', 'Checked-Out', 'Cancelled'],
            default: 'Confirmed',
        },
    },
    { timestamps: true }
);

const BookingModel = mongoose.model('Bookings', bookingSchema);
export default BookingModel;
