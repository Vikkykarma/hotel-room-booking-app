import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import api from './api/axios';

const firebaseConfig = {
    apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
    authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
    storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.REACT_APP_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

export const requestAndSaveFcmToken = async () => {
    try {
        console.log('1. Checking VAPID Key:', process.env.REACT_APP_FIREBASE_VAPID_KEY ? 'Present' : 'MISSING!');

        if (!('Notification' in window) || !('serviceWorker' in navigator)) {
            console.warn('Browser does not support notifications.');
            return;
        }

        const permission = await Notification.requestPermission();
        console.log('2. Permission status:', permission);

        if (permission !== 'granted') return;

        const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
        await navigator.serviceWorker.ready;
        console.log('3. Service Worker Ready');

        const token = await getToken(messaging, {
            vapidKey: process.env.REACT_APP_FIREBASE_VAPID_KEY,
            serviceWorkerRegistration: registration,
        });

        console.log('4. Generated FCM Token:', token);

        if (token) {
            const res = await api.post('/user/save-fcm-token', { fcmtoken: token });
            console.log('5. Saved in MongoDB:', res.data);
        }
    } catch (error) {
        console.error('FCM Error at step:', error);
    }
};

export const listenForegroundMessages = (callback) => {
    return onMessage(messaging, (payload) => {
        if (callback) callback(payload);
    });
};
