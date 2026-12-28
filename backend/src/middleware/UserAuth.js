import UserModel from '../models/UserModel.js';
import jwt from 'jsonwebtoken';

export const UserAuth = async (req, res, next) => {
    try {
        const { token } = req.cookies;

        if (!token) {
            return res
                .status(401)
                .json({ message: 'Unauthorized: No token provided' });
        }

        const decoded = jwt.verify(token, process.env.JWTSECRET);
        const userId = decoded.id || decoded.userid;

        const user = await UserModel.findById(userId).select('-password');
        if (!user) {
            return res.status(401).json({ message: 'Unauthorized: User not found' });
        }

        req.user = user;
        next();
    } catch (error) {
        return res
            .status(401)
            .json({ message: 'Unauthorized: Invalid or expired token' });
    }
};

// Optional Auth: Logged-in user ki ID nikalega, lekin guest user ko block nahi karega
export const OptionalUserAuth = async (req, res, next) => {
    try {
        const { token } = req.cookies;
        if (token) {
            const decoded = jwt.verify(token, process.env.JWTSECRET);
            const userId = decoded.id || decoded.userid;
            const user = await UserModel.findById(userId).select('-password');
            if (user) req.user = user;
        }
    } catch (error) {
        // Guest booking ke liye invalid/expired token ignore karein
    }
    next();
};
