import UserModel from "../models/UserModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const getCookieOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
});

export const NewUserRegister = async (req, res) => {
    try {
        const { name, mobile, email, password, confirmPassword } = req.body;

        if (!email || !password || !confirmPassword) {
            return res.status(400).json({ message: "All required fields must be filled" });
        }
        if (password !== confirmPassword) {
            return res.status(400).json({ message: "Password and confirm password do not match" });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const isUser = await UserModel.findOne({ email: normalizedEmail });
        if (isUser) {
            return res.status(400).json({ message: "Email already taken! Use another email." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await UserModel.create({
            name: name?.trim() || normalizedEmail.split("@")[0],
            mobile: mobile || 0,
            email: normalizedEmail,
            password: hashedPassword,
        });

        const userResponse = user.toObject();
        delete userResponse.password;

        return res.status(201).json({
            message: "Registered successfully! Please login.",
            user: userResponse,
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

export const NewUserLogin = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
    }

    try {
        const normalizedEmail = email.trim().toLowerCase();
        const user = await UserModel.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(404).json({ message: "User not registered, please register first" });
        }

        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.JWTSECRET,
            { expiresIn: "7d" }
        );

        res.cookie("token", token, {
            ...getCookieOptions(),
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        const userResponse = user.toObject();
        delete userResponse.password;

        return res.status(200).json({
            message: "Login successful!",
            user: userResponse,
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

export const updateUserProfile = async (req, res) => {
    try {
        const userId = req.user?._id;
        if (!userId) {
            return res.status(401).json({ success: false, message: "Unauthorized: Please login first" });
        }

        const { name, mobile, email, aadhar } = req.body;

        const updates = {};
        if (name !== undefined && name.trim() !== "") updates.name = name.trim();
        if (mobile !== undefined && mobile !== "") updates.mobile = mobile;
        if (aadhar !== undefined) updates.aadhar = aadhar.trim();

        if (email !== undefined && email.trim() !== "") {
            const normalizedEmail = email.trim().toLowerCase();
            const existingUser = await UserModel.findOne({
                email: normalizedEmail,
                _id: { $ne: userId },
            });

            if (existingUser) {
                return res.status(400).json({
                    success: false,
                    message: "यह ईमेल पहले से किसी अन्य अकाउंट के साथ रजिस्टर है।",
                });
            }
            updates.email = normalizedEmail;
        }

        const updatedUser = await UserModel.findByIdAndUpdate(
            userId,
            { $set: updates },
            { returnDocument: "after", runValidators: true }
        ).select("-password");

        if (!updatedUser) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: updatedUser,
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const logoutNewUser = async (req, res) => {
    try {
        res.clearCookie("token", getCookieOptions());
        return res.status(200).json({ message: "Logout successful!" });
    } catch (error) {
        return res.status(500).json({ message: "Logout failed", error: error.message });
    }
};
