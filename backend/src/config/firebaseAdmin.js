import { initializeApp, getApps, getApp, cert } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';

let messagingInstance = null;

try {
    if (process.env.FIREBASE_SECRET) {
        const serviceAccount = JSON.parse(process.env.FIREBASE_SECRET);
        if (serviceAccount.private_key) {
            serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, '\n');
        }
        const app =
            getApps().length === 0
                ? initializeApp({ credential: cert(serviceAccount) })
                : getApp();
        messagingInstance = getMessaging(app);
    }
} catch (error) {
    console.error('Firebase Admin Init Error:', error.message);
}

export const firebaseMessaging = messagingInstance;
