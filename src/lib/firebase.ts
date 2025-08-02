/**
 * @fileOverview This file initializes and configures the Firebase services used in the application.
 * It sets up Firebase Authentication, Firestore, and Storage, and exports them for use.
 * It also provides convenience functions for signing out, resetting passwords, and deleting users.
 */

import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  deleteUser,
  getAuth,
  sendPasswordResetEmail,
  signOut,
} from 'firebase/auth';
import { deleteDoc, doc, getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Your web app's Firebase configuration.
// IMPORTANT: Replace the placeholder values below with your actual
// Firebase project credentials, and move them to a .env.local file.
// To find these, go to your project's settings in the Firebase console.
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// A check to ensure that the Firebase config is not using placeholder values.
if (
  !firebaseConfig.apiKey ||
  firebaseConfig.apiKey.includes('YOUR_')
) {
  throw new Error(
    'Firebase config is missing or using placeholder values. Please make sure all NEXT_PUBLIC_FIREBASE_* environment variables are set in your .env file with your real project credentials.'
  );
}

/**
 * Initializes the Firebase app, ensuring that it is only initialized once.
 * This is important for Next.js environments where code can be executed multiple times.
 * @returns {FirebaseApp} The initialized Firebase app instance.
 */
const initializeFirebaseApp = (): FirebaseApp => {
  if (!getApps().length) {
    return initializeApp(firebaseConfig);
  }
  return getApp();
};

// Initialize the Firebase app.
const app = initializeFirebaseApp();

// Get instances of Firebase services.
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

/**
 * A convenience function to sign out the current user.
 * This can be called from anywhere in the app to trigger a sign-out.
 */
const signOutUser = () => signOut(auth);

/**
 * Deletes the currently signed-in user's account and their Firestore data.
 * @throws Will throw an error if no user is signed in or if the deletion fails.
 */
const deleteUserAccount = async () => {
  const user = auth.currentUser;
  if (!user) throw new Error('No user is currently signed in.');

  try {
    // First, delete the user's data from Firestore.
    const userDocRef = doc(db, 'users', user.uid);
    await deleteDoc(userDocRef);

    // Then, delete the user from Firebase Authentication.
    await deleteUser(user);
  } catch (error: any) {
    // Re-throw the error to be handled by the caller, which can inspect
    // the error code (e.g., 'auth/requires-recent-login').
    throw error;
  }
};

export { app, auth, db, storage, signOutUser, deleteUserAccount, sendPasswordResetEmail };
