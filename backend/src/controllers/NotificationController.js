import UserModel from '../models/UserModel.js';
import { firebaseMessaging } from '../config/firebaseAdmin.js';

// Logged-in user ka FCM token save karne ke liye
export const saveFcmToken = async (req, res) => {
    try {
        const { fcmtoken } = req.body;
        if (!fcmtoken) {
            return res.status(400).json({ message: 'FCM token is required' });
        }
        await UserModel.findByIdAndUpdate(req.user._id, { $set: { fcmtoken } });
        return res.status(200).json({ success: true, message: 'FCM token saved' });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

// Admin dwara sabhi registered users ko broadcast notification bhejne ke liye
export const sendBroadcastNotification = async (req, res) => {
    try {
        const { title, body, imageUrl } = req.body;
        if (!title || !body) {
            return res.status(400).json({ message: 'Title and message body are required' });
        }

        if (!firebaseMessaging) {
            return res.status(500).json({
                message: 'Firebase Admin configured nahi hai (.env mein FIREBASE_SECRET check karein).',
            });
        }

        const users = await UserModel.find({
            fcmtoken: { $exists: true, $ne: '' },
        }).select('fcmtoken');

        const tokens = [...new Set(users.map((u) => u.fcmtoken).filter(Boolean))];

        if (tokens.length === 0) {
            return res.status(400).json({
                message: 'Abhi kisi bhi user ne push notifications allow nahi kiye hain.',
            });
        }

        const message = {
            notification: {
                title,
                body,
                ...(imageUrl ? { imageUrl } : {}),
            },
            data: {
                url: '/',
            },
            tokens,
        };

        const response = await firebaseMessaging.sendEachForMulticast(message);

        // Invalid/expired tokens clean karein
        const invalidTokens = [];
        response.responses.forEach((resp, idx) => {
            if (!resp.success) {
                invalidTokens.push(tokens[idx]);
            }
        });
        if (invalidTokens.length > 0) {
            await UserModel.updateMany(
                { fcmtoken: { $in: invalidTokens } },
                { $set: { fcmtoken: '' } }
            );
        }

        return res.status(200).json({
            success: true,
            message: `Notification sent! Success: ${response.successCount}, Failed: ${response.failureCount}`,
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};
