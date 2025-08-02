/**
 * @fileOverview Service for managing onboarding questions in Firestore.
 */

import { db } from './firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import type { OnboardingQuestion } from './curriculum/types';

const ONBOARDING_QUESTIONS_COLLECTION = 'onboardingQuestions';

/**
 * Fetches all onboarding questions from Firestore, ordered by their 'order' field.
 * @returns {Promise<OnboardingQuestion[]>} A promise that resolves to an array of onboarding questions.
 */
export async function getOnboardingQuestions(): Promise<OnboardingQuestion[]> {
    const questionsCollectionRef = collection(db, ONBOARDING_QUESTIONS_COLLECTION);
    const q = query(questionsCollectionRef, orderBy('order', 'asc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as OnboardingQuestion));
}
