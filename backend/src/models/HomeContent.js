import mongoose from 'mongoose';

const HomeContentSchema = new mongoose.Schema(
    {
        hero: {
            videoUrl: { type: String, default: '' },
            title: { type: String, default: '' },
            subtitle: { type: String, default: '' },
            defaultGuests: { type: Number, default: 2 },
            minGuests: { type: Number, default: 1 },
            maxGuests: { type: Number, default: 10 },
        },
        deals: [
            {
                id: Number,
                title: String,
                subtitle: String,
                image: String,
            },
        ],
        videos: [
            {
                id: Number,
                title: String,
                subtitle: String,
                src: String,
            },
        ],
        places: [
            {
                id: Number,
                name: String,
                distance: String,
                category: String,
                description: String,
                image: String,
            },
        ],
        reviews: [
            {
                id: Number,
                name: String,
                location: String,
                rating: Number,
                stayType: String,
                comment: String,
            },
        ],
    },
    { timestamps: true }
);

const HomeContent = mongoose.model('HomeContent', HomeContentSchema);
export default HomeContent;
