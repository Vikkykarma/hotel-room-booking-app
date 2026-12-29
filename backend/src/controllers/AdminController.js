import RoomModel from '../models/RoomModel.js';
import BookingModel from '../models/BookingModel.js';
import CatalogModel from '../models/CatalogModel.js';

export const getAdminDashboardData = async (req, res) => {
    try {
        const rooms = await RoomModel.find().sort({ roomnumber: 1 });
        const bookings = await BookingModel.find()
            .populate('rooms')
            .sort({ createdAt: -1 });
        const catalog = await CatalogModel.find().sort({ createdAt: -1 });

        const totalRevenue = bookings
            .filter((b) => b.bookingStatus !== 'Cancelled')
            .reduce((sum, b) => sum + (b.totalAmount || 0), 0);

        const availableRoomsCount = rooms.filter((r) => r.isavailable).length;

        return res.status(200).json({
            stats: {
                totalRooms: rooms.length,
                availableRooms: availableRoomsCount,
                totalBookings: bookings.length,
                totalRevenue,
            },
            rooms,
            bookings,
            catalog,
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

export const getBookingById = async (req, res) => {
    try {
        const booking = await BookingModel.findById(req.params.id).populate('rooms');
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found.' });
        }
        return res.status(200).json({ booking });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

export const addRoom = async (req, res) => {
    try {
        const { roomnumber, roomtype, capacity, price, floor, anemities, isavailable } = req.body;
        const exists = await RoomModel.findOne({ roomnumber });
        if (exists) {
            return res.status(400).json({ message: `Room #${roomnumber} already exists.` });
        }

        const parsedAnemities = typeof anemities === 'string' ? JSON.parse(anemities) : anemities;

        let imagePaths = [];
        if (req.files && req.files.images) {
            imagePaths = req.files.images.map((file) => `/uploads/${file.filename}`);
        } else if (req.body.images) {
            imagePaths = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
        }

        let videoPath = '';
        if (req.files && req.files.video && req.files.video[0]) {
            videoPath = `/uploads/${req.files.video[0].filename}`;
        } else if (req.body.video) {
            videoPath = req.body.video;
        }

        const newRoom = await RoomModel.create({
            roomnumber,
            roomtype,
            capacity,
            price,
            floor,
            anemities: parsedAnemities,
            isavailable: isavailable !== undefined ? isavailable : true,
            images: imagePaths,
            video: videoPath,
        });

        return res.status(201).json({ message: 'Room added successfully!', room: newRoom });
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

export const updateRoom = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = { ...req.body };

        if (typeof updateData.anemities === 'string') {
            updateData.anemities = JSON.parse(updateData.anemities);
        }

        if (typeof updateData.images === 'string') {
            try {
                updateData.images = JSON.parse(updateData.images);
            } catch {
                updateData.images = updateData.images ? [updateData.images] : [];
            }
        }

        if (req.files && req.files.images && req.files.images.length > 0) {
            const uploadedImgs = req.files.images.map((file) => `/uploads/${file.filename}`);
            updateData.images = [...(updateData.images || []), ...uploadedImgs];
        }

        if (req.files && req.files.video && req.files.video[0]) {
            updateData.video = `/uploads/${req.files.video[0].filename}`;
        }

        const updatedRoom = await RoomModel.findByIdAndUpdate(id, updateData, {
            returnDocument: 'after',
            runValidators: true,
        });

        if (!updatedRoom) {
            return res.status(404).json({ message: 'Room not found.' });
        }

        return res.status(200).json({ message: 'Room updated successfully!', room: updatedRoom });
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};


export const deleteRoom = async (req, res) => {
    try {
        const { id } = req.params;
        await RoomModel.findByIdAndDelete(id);
        return res.status(200).json({ message: 'Room deleted successfully!' });
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

// Booking Status, Payment Status, Offline Payment, Dates, Rooms, aur Guest Details update karne ke liye
export const updateBookingStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            bookingStatus,
            paymentStatus,
            checkIn,
            checkOut,
            guestDetails,
            guestsCount,
            rooms,
            offlinePayment,
        } = req.body;

        const booking = await BookingModel.findById(id);
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found.' });
        }

        const previousRoomIds = booking.rooms.map((r) => String(r));
        let roomsOrDatesChanged = false;

        if (bookingStatus) {
            booking.bookingStatus = bookingStatus;
            if (bookingStatus === 'Checked-Out' && !booking.checkedOutAt) {
                booking.checkedOutAt = new Date();
            }
        }

        if (paymentStatus) {
            booking.paymentStatus = paymentStatus;
            if (paymentStatus === 'Paid') {
                booking.paidAmount = booking.totalAmount;
                booking.dueAmount = 0;
            }
        }

        if (guestsCount !== undefined) {
            booking.guestsCount = Number(guestsCount);
        }

        if (guestDetails && typeof guestDetails === 'object') {
            booking.guestDetails = {
                fullName: guestDetails.fullName ?? booking.guestDetails.fullName,
                email: guestDetails.email ?? booking.guestDetails.email,
                phone: guestDetails.phone ?? booking.guestDetails.phone,
                idType: guestDetails.idType ?? booking.guestDetails.idType,
                idNumber: guestDetails.idNumber ?? booking.guestDetails.idNumber,
                specialRequest:
                    guestDetails.specialRequest ?? booking.guestDetails.specialRequest,
            };
        }

        if (checkIn) booking.checkIn = new Date(checkIn);
        if (checkOut) booking.checkOut = new Date(checkOut);

        if (checkIn || checkOut) {
            if (booking.checkOut <= booking.checkIn) {
                return res
                    .status(400)
                    .json({ message: 'Check-out date must be after check-in date.' });
            }
            booking.nights = Math.max(
                1,
                Math.ceil((new Date(booking.checkOut) - new Date(booking.checkIn)) / 86400000)
            );
            roomsOrDatesChanged = true;
        }

        // Agar Admin ne Booked Rooms change/add/remove kiye hain
        if (Array.isArray(rooms)) {
            if (rooms.length === 0) {
                return res
                    .status(400)
                    .json({ message: 'Booking must have at least one room.' });
            }

            const newRoomIds = rooms.map((r) => String(r));
            const addedRoomIds = newRoomIds.filter((rId) => !previousRoomIds.includes(rId));
            const removedRoomIds = previousRoomIds.filter((rId) => !newRoomIds.includes(rId));

            if (addedRoomIds.length > 0) {
                const addedRoomsDocs = await RoomModel.find({ _id: { $in: addedRoomIds } });
                if (addedRoomsDocs.length !== addedRoomIds.length) {
                    return res.status(404).json({ message: 'One or more selected rooms not found.' });
                }
                const unavailable = addedRoomsDocs.find((r) => r.isavailable === false);
                if (unavailable) {
                    return res.status(400).json({
                        message: `Room #${unavailable.roomnumber} is currently unavailable.`,
                    });
                }
            }

            if (removedRoomIds.length > 0) {
                await RoomModel.updateMany(
                    { _id: { $in: removedRoomIds } },
                    { $set: { isavailable: true } }
                );
            }

            if (
                addedRoomIds.length > 0 &&
                (booking.bookingStatus === 'Confirmed' || booking.bookingStatus === 'Checked-In')
            ) {
                await RoomModel.updateMany(
                    { _id: { $in: addedRoomIds } },
                    { $set: { isavailable: false } }
                );
            }

            booking.rooms = newRoomIds;
            roomsOrDatesChanged = true;
        }

        // Rooms ya Nights change hone par Bill recalculate karein
        if (roomsOrDatesChanged) {
            const populatedRooms = await RoomModel.find({ _id: { $in: booking.rooms } });
            const roomsTotal = populatedRooms.reduce(
                (sum, r) => sum + Number(r.price || 0) * Number(booking.nights || 1),
                0
            );
            const foodsTotal = (booking.foodItems || []).reduce(
                (sum, f) => sum + Number(f.total || 0),
                0
            );
            const extrasTotal = (booking.extraItems || []).reduce(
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

            if (paymentStatus !== 'Paid') {
                if (updatedDue === 0 && paidSoFar > 0) {
                    booking.paymentStatus = 'Paid';
                } else if (updatedDue > 0 && paidSoFar > 0) {
                    booking.paymentStatus = 'Partial';
                } else if (updatedDue > 0 && paidSoFar === 0) {
                    booking.paymentStatus = 'Pending';
                }
            }
        }

        // Offline / Cash / Desk Payment Record karne ke liye
        if (offlinePayment && Number(offlinePayment.amount) > 0) {
            const receivedAmt = Number(offlinePayment.amount);
            const currentDue =
                booking.dueAmount !== undefined
                    ? Number(booking.dueAmount)
                    : Math.max(0, Number(booking.totalAmount || 0) - Number(booking.paidAmount || 0));

            if (receivedAmt > currentDue) {
                return res.status(400).json({
                    message: `Received amount (₹${receivedAmt}) cannot exceed remaining due (₹${currentDue}).`,
                });
            }

            const newPaid = Number(booking.paidAmount || 0) + receivedAmt;
            const newDue = Math.max(0, Number(booking.totalAmount || 0) - newPaid);

            booking.paidAmount = newPaid;
            booking.dueAmount = newDue;
            booking.paymentStatus = newDue === 0 ? 'Paid' : 'Partial';

            if (offlinePayment.method && booking.paymentMethod === 'Pay at Hotel') {
                booking.paymentMethod = offlinePayment.method;
            }

            if (!Array.isArray(booking.paymentHistory)) {
                booking.paymentHistory = [];
            }

            booking.paymentHistory.push({
                transactionId:
                    offlinePayment.reference?.trim() ||
                    `CASH-${Date.now().toString().slice(-6)}`,
                orderId: 'FRONT-DESK',
                amount: receivedAmt,
                method: offlinePayment.method || 'Cash at Desk',
                note: offlinePayment.note?.trim() || 'Admin Desk Payment Received',
                paidAt: new Date(),
            });
            booking.markModified('paymentHistory');
        }

        await booking.save();

        if (bookingStatus === 'Checked-Out' || bookingStatus === 'Cancelled') {
            await RoomModel.updateMany(
                { _id: { $in: booking.rooms } },
                { $set: { isavailable: true } }
            );
        } else if (bookingStatus === 'Confirmed' || bookingStatus === 'Checked-In') {
            await RoomModel.updateMany(
                { _id: { $in: booking.rooms } },
                { $set: { isavailable: false } }
            );
        }

        const updatedBooking = await BookingModel.findById(id).populate('rooms');
        return res
            .status(200)
            .json({ message: 'Booking updated successfully!', booking: updatedBooking });
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

// Catalog (Meals & Extra Stuff) Management
export const getCatalogItems = async (req, res) => {
    try {
        const items = await CatalogModel.find().sort({ createdAt: -1 });
        return res.status(200).json({ items });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

export const addCatalogItem = async (req, res) => {
    try {
        const { type, name, description, price, tag, course } = req.body;
        const imagePath = req.file ? `/uploads/${req.file.filename}` : req.body.image || '';

        const item = await CatalogModel.create({
            type,
            name,
            description,
            price: Number(price),
            tag,
            course,
            image: imagePath,
        });

        return res.status(201).json({ message: 'Item added successfully!', item });
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

export const deleteCatalogItem = async (req, res) => {
    try {
        await CatalogModel.findByIdAndDelete(req.params.id);
        return res.status(200).json({ message: 'Item deleted successfully!' });
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

