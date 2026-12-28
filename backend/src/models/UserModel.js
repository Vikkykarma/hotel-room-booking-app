import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
    name: { type: String, require: true },
    mobile: { type: Number, require: true },
    password: { type: String, require: true },
    email: { type: String, require: true, unique: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    isverified: { type: Boolean, default: false },
    isauthenticate: { type: Boolean, default: false },
    aadhar: { type: String, default: '' },
    sessionid: { type: String, default: '' },
    fcmtoken: { type: String, default: '' },
})

const UserModel = mongoose.model('Users', UserSchema)

export default UserModel