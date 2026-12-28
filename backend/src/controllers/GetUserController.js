import UserModel from "../models/UserModel.js";
import jwt from 'jsonwebtoken'
import BookingModel from '../models/BookingModel.js'


export const GetUserById = async (req, res) => {
    const { token } = req.cookies;

    const decoded = jwt.verify(token, process.env.JWTSECRET);
    const { userid } = decoded;
    try {
        const user = await UserModel.findById(userid)
        if (!user) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        return res.status(200).json({ data: user })('-password');
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
}

export const GetUserByBookingId = async (req, res) => {
    const { bookingid } = req.params;
    try {
        const user = await BookingModel.findById(bookingid).populate('userid', '-password');
        if (!user) {
            return res.status(404).json({ message: 'invalid booking' });
        }
        return res.status(200).json({ data: user });
    } catch (error) {
        return res.json(error.message)
    }
}