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
        support: {
            helpCenterUrl: { type: String, default: '#help' },
            cancellationPolicy: { type: String, default: 'Free cancellation up to 24 hours before check-in.' },
            privacyPolicy: { type: String, default: 'Your personal and payment data is 100% encrypted and secure.' },
            termsAndConditions: { type: String, default: 'Standard check-in at 12:00 PM and check-out at 11:00 AM.' },
            whatsappNumber: { type: String, default: '919876543210' },
            supportEmail: { type: String, default: 'support@royalstay.com' },
            supportPhone: { type: String, default: '+91 98765 43210' },
        },
    },
    { timestamps: true }
);

const HomeContent = mongoose.model('HomeContent', HomeContentSchema);
export default HomeContent;
