/**
 * @fileOverview Service for managing challenges in Firestore.
 */

import { db } from './firebase';
import { collection, getDocs, doc, setDoc, serverTimestamp, query, orderBy, updateDoc, deleteDoc, writeBatch } from 'firebase/firestore';
import type { Challenge } from './curriculum/types';

const CHALLENGES_COLLECTION = 'challenges';

const defaultChallenges: Omit<Challenge, 'id' | 'createdAt' | 'updatedAt'>[] = [
    // --- Daily Challenges ---
    {
        title: "Early Bird",
        description: "Complete your first lesson of the day.",
        category: "Daily",
        goal: 1,
        coinReward: 10,
        published: true,
    },
    {
        title: "Quiz Ace",
        description: "Score 80% or higher on any lesson quiz.",
        category: "Daily",
        goal: 1,
        coinReward: 15,
        published: true,
    },
    {
        title: "Practice Makes Perfect",
        description: "Play any game in the Practice Zone.",
        category: "Daily",
        goal: 1,
        coinReward: 5,
        published: true,
    },
     {
        title: "Perfect Pronunciation",
        description: "Use the text-to-speech feature 5 times.",
        category: "Daily",
        goal: 5,
        coinReward: 5,
        published: false,
    },
    // --- Weekly Challenges ---
    {
        title: "Dedicated Learner",
        description: "Complete 3 lessons in one week.",
        category: "Weekly",
        goal: 3,
        coinReward: 40,
        published: true,
    },
    {
        title: "Vocabulary Builder",
        description: "Complete 5 flashcard sets.",
        category: "Weekly",
        goal: 5,
        coinReward: 25,
        published: true,
    },
     {
        title: "Grammar Guru",
        description: "Master 2 grammar topics by completing all their exercises.",
        category: "Weekly",
        goal: 2,
        coinReward: 50,
        published: true,
    },
    {
        title: "Perfect Week",
        description: "Get a 100% score on 3 different quizzes this week.",
        category: "Weekly",
        goal: 3,
        coinReward: 75,
        published: false,
    },
    // --- Monthly Challenges ---
    {
        title: "Monthly Marathon",
        description: "Complete 15 lessons in a single month.",
        category: "Monthly",
        goal: 15,
        coinReward: 200,
        published: true,
    },
    {
        title: "Unit Finisher",
        description: "Complete an entire learning unit, including the final quiz.",
        category: "Monthly",
        goal: 1,
        coinReward: 100,
        published: true,
    },
    {
        title: "Challenge Champion",
        description: "Complete 10 other challenges this month.",
        category: "Monthly",
        goal: 10,
        coinReward: 150,
        published: false,
    },
    // --- Streak-Based Challenges ---
    {
        title: "Streak Starter",
        description: "Maintain a learning streak of 3 days.",
        category: "Streak-Based",
        goal: 3,
        coinReward: 30,
        published: true,
    },
    {
        title: "Committed Learner",
        description: "Maintain a learning streak of 7 days.",
        category: "Streak-Based",
        goal: 7,
        coinReward: 100,
        published: true,
    },
     {
        title: "30-Day Legend",
        description: "Maintain a learning streak of 30 days.",
        category: "Streak-Based",
        goal: 30,
        coinReward: 500,
        published: false,
    },
    // --- Special Challenges ---
     {
        title: "Weekend Warrior",
        description: "Complete 2 lessons over the weekend (Sat-Sun).",
        category: "Special",
        goal: 2,
        coinReward: 25,
        published: false,
    },
    {
        title: "Track Master",
        description: "Pass the final exam for any learning track.",
        category: "Special",
        goal: 1,
        coinReward: 500,
        published: true,
    },
     {
        title: "New Year Kickstart",
        description: "Complete 5 lessons in the first week of January.",
        category: "Seasonal",
        goal: 5,
        coinReward: 100,
        published: false,
    },
    {
        title: "Summer Sprint",
        description: "Complete a full unit during the summer months (June-August).",
        category: "Seasonal",
        goal: 1,
        coinReward: 150,
        published: false,
    }
];

export async function getChallenges(): Promise<Challenge[]> {
    const challengesCollectionRef = collection(db, CHALLENGES_COLLECTION);
    const q = query(challengesCollectionRef, orderBy('category'), orderBy('title'));
    let querySnapshot = await getDocs(q);

    // If the collection is empty, pre-populate it with default challenges
    if (querySnapshot.empty) {
        const batch = writeBatch(db);
        defaultChallenges.forEach(challengeData => {
            // Generate an ID from the title
            const id = challengeData.title.toLowerCase().replace(/\s+/g, '_');
            const docRef = doc(db, CHALLENGES_COLLECTION, id);
            batch.set(docRef, {
                ...challengeData,
                id: id,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            });
        });
        await batch.commit();
        // Re-fetch the data after populating
        querySnapshot = await getDocs(q);
    }

    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Challenge));
}

export async function addChallenge(data: Omit<Challenge, 'createdAt' | 'updatedAt'>): Promise<void> {
    const { id, ...rest } = data;
    const docRef = doc(db, CHALLENGES_COLLECTION, id);
    await setDoc(docRef, {
        ...rest,
        id: id,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });
}

export async function updateChallenge(id: string, data: Partial<Omit<Challenge, 'id' | 'createdAt'>>): Promise<void> {
    const docRef = doc(db, CHALLENGES_COLLECTION, id);
    await updateDoc(docRef, {
        ...data,
        updatedAt: serverTimestamp(),
    });
}

export async function deleteChallenge(id: string): Promise<void> {
    const docRef = doc(db, CHALLENGES_COLLECTION, id);
    await deleteDoc(docRef);
}
