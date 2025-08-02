/**
 * @fileOverview This service provides functions for interacting with the
 * games data stored in Firestore. It abstracts the database queries
 * for creating, reading, updating, and deleting games.
 */

import { db, storage } from './firebase';
import { collection, getDocs, doc, getDoc, setDoc, serverTimestamp, query, where, orderBy, addDoc, limit, updateDoc, deleteDoc, writeBatch } from 'firebase/firestore';
import type { GrammarRule, VocabularyItem } from './curriculum/types';

// The path to the games collection is now built relative to a lesson document.
const CURRICULUMS_COLLECTION = 'curriculums';
const UNITS_COLLECTION = 'units';
const LESSONS_COLLECTION = 'lessons';

/**
 * Fetches all vocabulary items for a list of unit IDs and aggregates them.
 */
export async function getAllVocabularyForUnits(curriculumId: string, unitIds: string[]): Promise<VocabularyItem[]> {
    if (unitIds.length === 0) {
        return [];
    }
    
    const allVocabulary: VocabularyItem[] = [];
    
    await Promise.all(unitIds.map(async (unitId) => {
        const lessonsSnapshot = await getDocs(query(collection(db, CURRICULUMS_COLLECTION, curriculumId, UNITS_COLLECTION, unitId, LESSONS_COLLECTION)));
        
        lessonsSnapshot.forEach(lessonDoc => {
            const lessonData = lessonDoc.data();
            if (lessonData.vocabulary) {
                allVocabulary.push(...lessonData.vocabulary);
            }
        });
    }));

    return allVocabulary;
}

/**
 * Fetches all grammar rules for a list of unit IDs.
 */
export async function getAllGrammarForUnits(curriculumId: string, unitIds: string[]): Promise<GrammarRule[]> {
    if (unitIds.length === 0) {
        return [];
    }
    
    const allGrammar: GrammarRule[] = [];
    
    await Promise.all(unitIds.map(async (unitId) => {
        const lessonsSnapshot = await getDocs(query(collection(db, CURRICULUMS_COLLECTION, curriculumId, UNITS_COLLECTION, unitId, LESSONS_COLLECTION)));
        
        lessonsSnapshot.forEach(lessonDoc => {
            const lessonData = lessonDoc.data();
            if (lessonData.grammar) {
                allGrammar.push(...lessonData.grammar);
            }
        });
    }));

    return allGrammar;
}
