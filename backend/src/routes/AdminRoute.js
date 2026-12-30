import express from 'express';
import {
    addRoom,
    updateRoom,
    getAdminDashboardData,
    deleteRoom,
    updateBookingStatus,
    getBookingById,
    getCatalogItems,
    addCatalogItem,
    deleteCatalogItem,
} from '../controllers/AdminController.js';
import { sendBroadcastNotification } from '../controllers/NotificationController.js';
import {
    getAllContacts,
    markContactRead,
    deleteContact,
} from '../controllers/ContactController.js';
import upload, { roomMediaUpload } from '../config/multer.js';

const router = express.Router();

router.get('/dashboard', getAdminDashboardData);
router.post('/add-room', roomMediaUpload, addRoom);
router.put('/update-room/:id', roomMediaUpload, updateRoom);
router.delete('/delete-room/:id', deleteRoom);
router.get('/booking/:id', getBookingById);
router.patch('/booking/:id', updateBookingStatus);

// Meals & Extra Stuff Catalog Routes
router.get('/catalog', getCatalogItems);
router.post('/catalog', upload.single('image'), addCatalogItem);
router.delete('/catalog/:id', deleteCatalogItem);

// Admin Broadcast FCM Notification Route
router.post('/send-notification', sendBroadcastNotification);

// Admin Contact Queries Routes
router.get('/contacts', getAllContacts);
router.patch('/contacts/:id/read', markContactRead);
router.delete('/contacts/:id', deleteContact);

// Payment Screenshot Upload Route
router.post('/upload-screenshot', upload.single('screenshot'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No screenshot uploaded.' });
    }
    return res.status(200).json({ url: `/uploads/${req.file.filename}` });
});

export default router;
