/**
 * @fileOverview Service for managing reward settings in Firestore.
 */

import { db } from './firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import type { RewardSettings } from './curriculum/types';

const REWARDS_COLLECTION = 'rewards';
const CONFIG_DOC = 'config';

const defaultConfig: RewardSettings = {
    lessonCompletion: 10,
    quizAfterLesson: 5,
    finalQuizCompletion: 25,
    levelAssessmentCompletion: 50,
    finalTrackExamCompletion: 100,
    flashcardSetCompletion: 5,
};

export async function getRewardSettings(): Promise<RewardSettings> {
    const docRef = doc(db, REWARDS_COLLECTION, CONFIG_DOC);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        return { ...defaultConfig, ...docSnap.data() };
    } else {
        await setDoc(docRef, defaultConfig);
        return defaultConfig;
    }
}

export async function updateRewardSettings(data: Partial<RewardSettings>): Promise<void> {
    const docRef = doc(db, REWARDS_COLLECTION, CONFIG_DOC);
    await setDoc(docRef, data, { merge: true });
}
