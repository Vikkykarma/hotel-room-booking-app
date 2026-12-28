import express from "express";
import { RegisterUser, LoginUser, LogoutUser, LoginByOtp, GetCurrentUser } from "../controllers/UserController.js";
import { GetUserById, GetUserByBookingId } from "../controllers/GetUserController.js";
import { UserAuth } from "../middleware/UserAuth.js";
import { OtpSender } from "../middleware/OtpVerifier.js";

const router = express.Router();

router.post('/register', RegisterUser);
router.post('/login', LoginUser);
router.post('/otpsender', OtpSender)
router.post('/loginbyotp', LoginByOtp);
router.post('/logout', UserAuth, LogoutUser);
router.get('/getuserbyid', UserAuth, GetUserById);
router.get('/booking/:bookingid', UserAuth, GetUserByBookingId);
router.get('/getuser', UserAuth, GetCurrentUser)

export default router;