import mongoose from 'mongoose';

const CatalogSchema = new mongoose.Schema(
    {
        type: {
            type: String,
            enum: ['meal', 'extra'],
            required: true,
        },
        name: { type: String, required: true, trim: true },
        description: { type: String, default: '' },
        price: { type: Number, required: true },
        tag: { type: String, default: 'Veg' }, // Veg, Non-Veg, Chef Special, Service, Amenity
        course: { type: String, default: 'Main Course' },
        image: { type: String, default: '' },
    },
    { timestamps: true }
);

const CatalogModel = mongoose.model('Catalog', CatalogSchema);
export default CatalogModel;
