export const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

export const STATIC_MEDIA = {
    heroVideo: 'https://mixkit.co',
    roomVideo: 'https://assets.mixkit.co/videos/4198/4198-720.mp4',
    bathroomVideo: 'https://assets.mixkit.co/videos/4197/4197-720.mp4',
    corridorVideo: 'https://assets.mixkit.co/videos/34613/34613-720.mp4',
    defaultRoomImg: 'https://unsplash.com',
    defaultMealImg: 'https://unsplash.com',
};

export const getMediaUrl = (path) => {
    if (!path) return '';
    return path.startsWith('http') ? path : `${BACKEND_URL}${path}`;
};
