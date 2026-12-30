import express from "express";
import { RegisterUser, LoginUser, LogoutUser, LoginByOtp, GetCurrentUser } from "../controllers/UserController.js";
import { GetUserById, GetUserByBookingId } from "../controllers/GetUserController.js";
import { saveFcmToken } from "../controllers/NotificationController.js";
import { submitContactQuery } from "../controllers/ContactController.js";
import { UserAuth } from "../middleware/UserAuth.js";
import { OtpSender } from "../middleware/OtpVerifier.js";

const router = express.Router();

router.post('/register', RegisterUser);
router.post('/login', LoginUser);
router.post('/otpsender', OtpSender);
router.post('/loginbyotp', LoginByOtp);
router.post('/logout', UserAuth, LogoutUser);
router.get('/getuserbyid', UserAuth, GetUserById);
router.get('/booking/:bookingid', UserAuth, GetUserByBookingId);
router.get('/getuser', UserAuth, GetCurrentUser);

// FCM Token & Public Contact Us Route
router.post('/save-fcm-token', UserAuth, saveFcmToken);
router.post('/contact-us', submitContactQuery);

export default router;
