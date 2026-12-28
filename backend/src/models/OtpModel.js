import mongoose from "mongoose";

const OtpSchema = new mongoose.Schema({
    mobile: { type: Number, require: true, unique: true },
    otp: { type: Number, require: true, require: true },
    createdAt: { type: Date, default: Date.now, expires: 300 }
})

const OtpModel = mongoose.model('Otps', OtpSchema)

export default OtpModel