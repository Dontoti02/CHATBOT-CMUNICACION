// Utilidad para debuggear la configuración de Firebase
import { firebaseConfig } from '@/firebase/config';

export function debugFirebaseConfig() {
  console.log('🔥 Firebase Configuration Debug:');
  console.log('API Key:', firebaseConfig.apiKey ? '✅ Set' : '❌ Missing');
  console.log('Auth Domain:', firebaseConfig.authDomain ? '✅ Set' : '❌ Missing');
  console.log('Project ID:', firebaseConfig.projectId ? '✅ Set' : '❌ Missing');
  console.log('Storage Bucket:', firebaseConfig.storageBucket ? '✅ Set' : '❌ Missing');
  console.log('Messaging Sender ID:', firebaseConfig.messagingSenderId ? '✅ Set' : '❌ Missing');
  console.log('App ID:', firebaseConfig.appId ? '✅ Set' : '❌ Missing');
  
  console.log('🌍 Environment Variables:');
  console.log('NEXT_PUBLIC_FIREBASE_API_KEY:', process.env.NEXT_PUBLIC_FIREBASE_API_KEY ? '✅ Set' : '❌ Missing');
  console.log('NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN:', process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ? '✅ Set' : '❌ Missing');
  console.log('NEXT_PUBLIC_FIREBASE_PROJECT_ID:', process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ? '✅ Set' : '❌ Missing');
  
  return firebaseConfig;
}

export function getTestCredentials() {
  return {
    admin: {
      email: 'admin@comunicaperu.com',
      password: 'admin123456',
      role: 'admin'
    },
    teacher: {
      email: 'profesor@comunicaperu.com', 
      password: 'profesor123456',
      role: 'teacher'
    },
    student: {
      email: 'estudiante@comunicaperu.com',
      password: 'estudiante123456', 
      role: 'student'
    }
  };
}
