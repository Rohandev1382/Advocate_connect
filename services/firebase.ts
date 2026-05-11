// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  type User as FirebaseUser,
} from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCno9P9dheMT_qL1z9rPH0_O2RRV1MmzAE",
  authDomain: "centering-cable-464921-a4.firebaseapp.com",
  projectId: "centering-cable-464921-a4",
  storageBucket: "centering-cable-464921-a4.firebasestorage.app",
  messagingSenderId: "19948781597",
  appId: "1:19948781597:web:c2fc1dcd84a7d4c9f706f4",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth
const auth = getAuth(app);

// Re-export commonly used auth helpers
export {
  app,
  auth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
};

export type { FirebaseUser };