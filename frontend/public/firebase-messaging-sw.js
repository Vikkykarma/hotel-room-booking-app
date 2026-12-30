/* eslint-disable no-undef */
/* eslint-disable no-restricted-globals */

const CDN_PATH = ['https://www.gstatic.com', 'firebasejs', '10.13.2'].join('/');
importScripts(`${CDN_PATH}/firebase-app-compat.js`);
importScripts(`${CDN_PATH}/firebase-messaging-compat.js`);

firebase.initializeApp({
    apiKey: "AIzaSyBr8ttyqCPruAPKR9nsOCdksX7xQV4e9pI",
    authDomain: "firebaseapp.com",
    projectId: "hotel-booking-app-f2489",
    storageBucket: "hotel-booking-app-f2489.firebasestorage.app",
    messagingSenderId: "558656079735",
    appId: "1:558656079735:web:8ba2e7c591db36a4728372",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
    const title = payload.notification?.title || 'RoyalStay Offer';
    const options = {
        body: payload.notification?.body || '',
        icon: '/favicon.ico',
        image: payload.notification?.image,
    };
    self.registration.showNotification(title, options);
});
