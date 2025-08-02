/**
 * @fileOverview Service for managing global system settings in Firestore.
 */

import { db } from './firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import type { SystemSettings } from './curriculum/types';

const SYSTEM_COLLECTION = 'system';
const SETTINGS_DOC = 'settings';

const defaultSettings: SystemSettings = {
    onboardingQuizEnabled: true,
    placementTestEnabled: true,
    googleAuthEnabled: true,
    emailAuthEnabled: true,
    emailVerificationRequired: true,
    defaultStartingCoins: 100,
};

export async function getSystemSettings(): Promise<SystemSettings> {
    const docRef = doc(db, SYSTEM_COLLECTION, SETTINGS_DOC);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        // Merge with defaults to ensure new settings are included
        return { ...defaultSettings, ...docSnap.data() };
    } else {
        // If config doesn't exist, create it with default values
        await setDoc(docRef, defaultSettings);
        return defaultSettings;
    }
}

export async function updateSystemSettings(data: Partial<SystemSettings>): Promise<void> {
    const docRef = doc(db, SYSTEM_COLLECTION, SETTINGS_DOC);
    await setDoc(docRef, data, { merge: true });
}
