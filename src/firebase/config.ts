// Firebase configuration using environment variables
export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyDU4-P9efq7rawgtBMLW-bWT95S4GTVCNc",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "chat-bot-b9b3f.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "chat-bot-b9b3f",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "chat-bot-b9b3f.appspot.com",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "403217458455",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:403217458455:web:bfb93652a17fde17b34352"
};
