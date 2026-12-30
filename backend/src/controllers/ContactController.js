import ContactModel from '../models/ContactModel.js';

export const submitContactQuery = async (req, res) => {
    try {
        const { email, mobile, question } = req.body;
        if (!email || !mobile || !question) {
            return res.status(400).json({ message: 'Email, mobile aur question sabhi zaroori hain.' });
        }

        const newQuery = await ContactModel.create({ email, mobile, question });
        return res.status(201).json({
            success: true,
            message: 'Aapka message bhej diya gaya hai! Hamari team jald sampark karegi.',
            contact: newQuery,
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

export const getAllContacts = async (req, res) => {
    try {
        const contacts = await ContactModel.find().sort({ createdAt: -1 });
        return res.status(200).json({ contacts });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

export const markContactRead = async (req, res) => {
    try {
        const updated = await ContactModel.findByIdAndUpdate(
            req.params.id,
            { isRead: true },
            { returnDocument: 'after' }
        );
        return res.status(200).json({ contact: updated });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

export const deleteContact = async (req, res) => {
    try {
        await ContactModel.findByIdAndDelete(req.params.id);
        return res.status(200).json({ message: 'Message deleted!' });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};
