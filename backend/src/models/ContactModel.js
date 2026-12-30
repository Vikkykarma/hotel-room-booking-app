import mongoose from 'mongoose';

const ContactSchema = new mongoose.Schema(
    {
        email: { type: String, required: true, trim: true, lowercase: true },
        mobile: { type: String, required: true, trim: true },
        question: { type: String, required: true, trim: true },
        isRead: { type: Boolean, default: false },
    },
    { timestamps: true }
);

const ContactModel = mongoose.model('Contacts', ContactSchema);
export default ContactModel;
