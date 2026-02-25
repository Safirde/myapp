import { initializeApp } from 'firebase/app';
import { getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyCTXZfZ6x_vyUqTMYSMMWYzbq3HxrPwJEg",
  authDomain: "signmate-app-project.firebaseapp.com",
  projectId: "signmate-app-project",
  storageBucket: "signmate-app-project.firebasestorage.app",
  messagingSenderId: "384223237262",
  appId: "1:384223237262:web:57f3605d4ce9e76f0be5df",
  measurementId: "G-4QP6SK2G1P"
};

const app = initializeApp(firebaseConfig);

// Initialize auth
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);

export default app;
