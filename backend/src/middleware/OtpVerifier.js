import OtpModel from '../models/OtpModel.js'
import crypto from 'crypto'

export const OtpSender = async (req, res) => {
    const { mobile } = req.body
    const mobileRegex = /^[0-9]{10}$/;

    if (!mobile) { return res.json('mobile is mandate') }
    if (!mobileRegex.test(mobile)) { return res.json('invalid mobile number') }

    try {
        const otp = crypto.randomInt(100000, 1000000).toString()
        const otpData = await OtpModel.create({ mobile, otp })
        return res.json({ otp: otpData.otp, mobile: otpData.mobile })
    } catch (error) {
        return res.json(error.message)
    }

}

export const OtpVerifier = async (req, res) => {
    const { mobile, otp } = req.body
    const mobileRegex = /^[0-9]{10}$/;

    if (!mobile || !otp) { return res.json('mobile and otp both mandate') }
    if (!mobileRegex.test(mobile)) { return res.json('invalid mobile number') }

    try {
        const savedOtp = await OtpModel.findOne({ mobile, otp })
        if (!savedOtp) {
            return res.json('Invalid OTP')
        }
        return res.json('OTP verified successfully')
    } catch (error) {
        return res.json('Error occurred while verifying OTP')
    }

}