import express from 'express';
import {
    logoutNewUser,
    NewUserLogin,
    NewUserRegister,
    updateUserProfile,
} from '../controllers/NewUserControllers.js';
import { UserAuth } from '../middleware/UserAuth.js';

const router = express.Router();

router.post('/register', NewUserRegister);
router.post('/login', NewUserLogin);
router.put('/update-profile', UserAuth, updateUserProfile);
router.post('/logout', logoutNewUser);

export default router;
