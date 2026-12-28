import UserModel from '../models/UserModel.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import OtpModel from '../models/OtpModel.js';

export const RegisterUser = async (req, res) => {
    const { name, email, password, mobile } = req.body;
    const mobileRegex = /^[0-9]{10}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || !email || !password) {
        return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    if (!emailRegex.test(email)) {
        return res.status(400).json({ message: 'Invalid email format' });
    }
    if (!mobileRegex.test(req.body.mobile)) {
        return res.status(400).json({ message: 'Invalid mobile number format' });
    }

    try {
        const existingUser = await UserModel.findOne({ email, mobile });
        if (existingUser) {
            return res.status(400).json({ message: 'Email already exists' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await UserModel.create({ name, email, password: hashedPassword, mobile, isverified: true });
        return res.status(201).json(newUser)
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

export const LoginUser = async (req, res) => {
    const { email, password } = req.body;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }
    if (!emailRegex.test(email)) {
        return res.status(400).json({ message: 'Invalid email format' });
    }
    try {
        const user = await UserModel.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'user not found' });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }
        if (user.sessionid) {
            console.log('we replace your session');
        }
        const sessionId = crypto.randomBytes(16).toString('hex');
        user.sessionid = sessionId;
        await user.save();
        res.cookie('token', jwt.sign({ userid: user._id, sessionid: sessionId }, process.env.JWTSECRET, { expiresIn: '1d' }), {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
        });

        return res.status(200).json({ message: 'Login successful' });
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

export const LoginByOtp = async (req, res) => {
    const { mobile, otp } = req.body;
    const mobileRegex = /^[0-9]{10}$/;

    if (!mobile || !otp) {
        return res.status(400).json({ message: 'Mobile and OTP are required' });
    }
    if (!mobileRegex.test(mobile)) {
        return res.status(400).json({ message: 'Invalid mobile number format' });
    }

    try {
        const user = await UserModel.findOne({ mobile });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const validOtp = await OtpModel.findOne({ mobile, otp });
        if (!validOtp) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        if (user.sessionid) {
            console.log('we replace your session');
        }
        const sessionId = crypto.randomBytes(16).toString('hex');
        user.sessionid = sessionId;
        await user.save();

        await OtpModel.deleteOne({ _id: validOtp._id });

        const token = jwt.sign(
            { userid: user._id, sessionid: user.sessionid },
            process.env.JWTSECRET,
            { expiresIn: '1d' }
        );

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 24 * 60 * 60 * 1000
        });

        return res.status(200).json({ message: 'Login successful', data: user });

    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};


export const LogoutUser = async (req, res) => {
    const user = req.user;
    user.sessionid = null;
    await user.save();
    res.clearCookie('token');
    return res.status(200).json({ message: 'Logout successful' });
}


// Fetching current user 

export const GetCurrentUser = async (req, res) => {
    const user = req.user
    if (user) {
        return res.json({ user: user })
    } else {
        return res.json('user not authenticate')
    }
}
