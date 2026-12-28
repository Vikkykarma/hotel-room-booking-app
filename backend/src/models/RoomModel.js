import mongoose from 'mongoose';

const RoomSchema = new mongoose.Schema(
    {
        roomnumber: { type: Number, required: true },
        roomtype: { type: String, required: true },
        capacity: { type: String },
        price: { type: Number, required: true },
        floor: { type: Number, required: true },
        anemities: {
            ac: { type: Boolean, default: true },
            wifi: { type: Boolean, default: false },
            mealplan: {
                type: String,
                enum: ['breakfast', 'breakfast+dinner', 'unlimited food'],
            },
            balconeyview: { type: Boolean, default: false },
            customFacilities: { type: [String], default: [] }, // Nayi custom facilities ke liye
        },
        isavailable: { type: Boolean, default: true },
        images: [String],
        video: { type: String, default: '' },
    },
    { timestamps: true }
);

const RoomModel = mongoose.model('Rooms', RoomSchema);
export default RoomModel;
