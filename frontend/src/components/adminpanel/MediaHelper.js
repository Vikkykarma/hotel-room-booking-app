export const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

export const getMediaUrl = (path) => {
    if (!path) return '';
    return path.startsWith('http') ? path : `${BACKEND_URL}${path}`;
};
