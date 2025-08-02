/**
 * @fileOverview This service provides functions for interacting with the
 * curriculum data stored in Firestore. It abstracts the database queries
 * for creating, reading, updating, and deleting curriculum content.
 */

import { db, storage } from './firebase';
import { collection, getDocs, doc, getDoc, setDoc, serverTimestamp, query, where, orderBy, addDoc, limit, updateDoc, deleteDoc, writeBatch, Timestamp } from 'firebase/firestore';
import type { Curriculum, Unit, Lesson, LevelAssessment, Certificate, Game } from './curriculum/types';

const CURRICULUMS_COLLECTION = 'curriculums';
const UNITS_COLLECTION = 'units';
const LESSONS_COLLECTION = 'lessons';
const LEVEL_ASSESSMENTS_COLLECTION = 'levelAssessments';
const CERTIFICATES_COLLECTION = 'certificates';

// --- Curriculum Level Functions ---

export async function getCurriculums(): Promise<Curriculum[]> {
  const q = query(collection(db, CURRICULUMS_COLLECTION), orderBy('createdAt', 'desc'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Curriculum));
}

export async function getPublishedCurriculums(): Promise<Curriculum[]> {
  const q = query(collection(db, CURRICULUMS_COLLECTION), where('published', '==', true));
  const querySnapshot = await getDocs(q);
  const curriculums = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Curriculum));
  
  return curriculums.sort((a, b) => b.createdAt.seconds - a.createdAt.seconds);
}

export async function getCurriculum(id: string): Promise<Curriculum | null> {
    const docRef = doc(db, CURRICULUMS_COLLECTION, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Curriculum;
    }
    return null;
}

export async function addCurriculum(data: Omit<Curriculum, 'createdAt' | 'updatedAt' | 'finalExam' | 'finalExamPassPercentage'>): Promise<string> {
    const { id, ...rest } = data;
    const docRef = doc(db, CURRICULUMS_COLLECTION, id);
    await setDoc(docRef, {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });
    return id;
}

export async function updateCurriculum(id: string, data: Partial<Omit<Curriculum, 'id' | 'createdAt'>>): Promise<void> {
    const docRef = doc(db, CURRICULUMS_COLLECTION, id);
    await updateDoc(docRef, {
        ...data,
        updatedAt: serverTimestamp(),
    });
}

export async function deleteCurriculum(id: string): Promise<void> {
    const docRef = doc(db, CURRICULUMS_COLLECTION, id);
    await deleteDoc(docRef);
}

export async function duplicateCurriculum(curriculumId: string): Promise<void> {
    const originalCurriculum = await getCurriculum(curriculumId);
    if (!originalCurriculum) throw new Error("Curriculum not found");

    const newCurriculumId = `${originalCurriculum.id}-copy-${Date.now()}`;
    const newCurriculumData = {
        ...originalCurriculum,
        id: newCurriculumId,
        title: `${originalCurriculum.title} (Copy)`,
        published: false, // Duplicates are always drafts
    };
    
    // Create new curriculum doc
    await addCurriculum(newCurriculumData);
    
    // Duplicate all units
    const units = await getUnitsForCurriculum(curriculumId);
    for (const unit of units) {
        await duplicateUnit(curriculumId, unit.id, newCurriculumId);
    }
    
    // Duplicate all level assessments
    const assessments = await getLevelAssessments(curriculumId);
    for (const assessment of assessments) {
        await updateLevelAssessment(newCurriculumId, assessment.id, {
            questions: assessment.questions,
            passPercentage: assessment.passPercentage,
        });
    }
}

export async function exportCurriculumAsJson(curriculumId: string): Promise<any> {
    const curriculum = await getCurriculum(curriculumId);
    if (!curriculum) throw new Error("Curriculum not found");

    const units = await getUnitsForCurriculum(curriculumId);
    const unitsWithContent = await Promise.all(units.map(async (unit) => {
        const lessons = await getLessonsForUnit(curriculumId, unit.id);
        return { ...unit, lessons: lessons };
    }));

    const assessments = await getLevelAssessments(curriculumId);

    const { createdAt, updatedAt, ...restOfCurriculum } = curriculum;

    return {
        ...restOfCurriculum,
        units: unitsWithContent,
        levelAssessments: assessments,
    };
}


export async function importCurriculumFromJson(curriculumId: string, data: any): Promise<void> {
    const batch = writeBatch(db);

    // Update main curriculum doc
    const { units: unitsData, levelAssessments: assessmentsData, ...curriculumData } = data;
    const curriculumRef = doc(db, CURRICULUMS_COLLECTION, curriculumId);
    batch.update(curriculumRef, { ...curriculumData, updatedAt: serverTimestamp() });

    // Handle Units
    const incomingUnitIds = unitsData.map((u: Unit) => u.id);
    const existingUnits = await getUnitsForCurriculum(curriculumId);
    const existingUnitIds = existingUnits.map(u => u.id);

    // Delete units that are not in the incoming JSON
    for (const unit of existingUnits) {
        if (!incomingUnitIds.includes(unit.id)) {
            const unitRef = doc(db, CURRICULUMS_COLLECTION, curriculumId, UNITS_COLLECTION, unit.id);
            batch.delete(unitRef);
        }
    }

    for (const unitData of unitsData) {
        const { lessons: lessonsData, ...unitFields } = unitData;
        const unitRef = doc(db, CURRICULUMS_COLLECTION, curriculumId, UNITS_COLLECTION, unitFields.id);
        
        batch.set(unitRef, {
            ...unitFields,
            // Ensure timestamps are added for new items
            createdAt: existingUnitIds.includes(unitFields.id) ? (await getDoc(unitRef)).data()?.createdAt : serverTimestamp(),
            updatedAt: serverTimestamp()
        }, { merge: true });

        // Handle Lessons
        const incomingLessonIds = lessonsData.map((l: Lesson) => l.id);
        const existingLessons = await getLessonsForUnit(curriculumId, unitFields.id);
        const existingLessonIds = existingLessons.map(l => l.id);

        for (const lesson of existingLessons) {
            if (!incomingLessonIds.includes(lesson.id)) {
                const lessonRef = doc(db, CURRICULUMS_COLLECTION, curriculumId, UNITS_COLLECTION, unitFields.id, LESSONS_COLLECTION, lesson.id);
                batch.delete(lessonRef);
            }
        }

        for (const lessonData of lessonsData) {
            const lessonRef = doc(db, CURRICULUMS_COLLECTION, curriculumId, UNITS_COLLECTION, unitFields.id, LESSONS_COLLECTION, lessonData.id);

            batch.set(lessonRef, {
                ...lessonData,
                createdAt: existingLessonIds.includes(lessonData.id) ? (await getDoc(lessonRef)).data()?.createdAt : serverTimestamp(),
                updatedAt: serverTimestamp()
            }, { merge: true });
        }
    }
    
    // Handle Level Assessments
    for (const assessment of assessmentsData) {
        const assessmentRef = doc(db, CURRICULUMS_COLLECTION, curriculumId, LEVEL_ASSESSMENTS_COLLECTION, assessment.id);
        batch.set(assessmentRef, { ...assessment, updatedAt: serverTimestamp() }, { merge: true });
    }

    await batch.commit();
}



// --- Unit Level Functions ---

export async function getUnitsForCurriculum(curriculumId: string): Promise<Unit[]> {
  const q = query(
    collection(db, CURRICULUMS_COLLECTION, curriculumId, UNITS_COLLECTION),
    orderBy('order', 'asc')
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Unit));
}

export async function getUnit(curriculumId: string, unitId: string): Promise<Unit | null> {
    const docRef = doc(db, CURRICULUMS_COLLECTION, curriculumId, UNITS_COLLECTION, unitId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Unit;
    }
    return null;
}


export async function addUnit(curriculumId: string, data: Omit<Unit, 'createdAt' | 'updatedAt' | 'finalQuiz' | 'passPercentage' | 'lessons'>): Promise<string> {
    const { id, ...rest } = data;
    const unitCollectionRef = collection(db, CURRICULUMS_COLLECTION, curriculumId, UNITS_COLLECTION);
    const docRef = doc(unitCollectionRef, id);
    await setDoc(docRef, {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });
    return id;
}

export async function updateUnit(curriculumId: string, unitId: string, data: Partial<Omit<Unit, 'id' | 'createdAt'>>): Promise<void> {
    const docRef = doc(db, CURRICULUMS_COLLECTION, curriculumId, UNITS_COLLECTION, unitId);
    await updateDoc(docRef, {
        ...data,
        updatedAt: serverTimestamp(),
    });
}

export async function deleteUnit(curriculumId: string, unitId: string): Promise<void> {
    const docRef = doc(db, CURRICULUMS_COLLECTION, curriculumId, UNITS_COLLECTION, unitId);
    await deleteDoc(docRef);
}

export async function duplicateUnit(originalCurriculumId: string, unitId: string, targetCurriculumId: string): Promise<void> {
    const originalUnit = await getUnit(originalCurriculumId, unitId);
    if (!originalUnit) throw new Error("Unit not found");

    const newUnitId = `${originalUnit.id}-copy-${Date.now()}`;
    const newUnitData = {
        ...originalUnit,
        id: newUnitId,
        title: `${originalUnit.title} (Copy)`,
    };
    
    // Create new unit
    await addUnit(targetCurriculumId, newUnitData as Omit<Unit, 'createdAt' | 'updatedAt' | 'finalQuiz' | 'passPercentage' | 'lessons'>);
    
    // Duplicate all lessons from original unit to new unit
    const lessons = await getLessonsForUnit(originalCurriculumId, unitId);
    const batch = writeBatch(db);
    
    for (const lesson of lessons) {
        const newLessonRef = doc(collection(db, CURRICULUMS_COLLECTION, targetCurriculumId, UNITS_COLLECTION, newUnitId, LESSONS_COLLECTION));
        const { id, createdAt, updatedAt, ...lessonData } = lesson;
        batch.set(newLessonRef, {
            ...lessonData,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });
    }
    
    await batch.commit();
}


// --- Lesson Level Functions ---

export async function getLessonsForUnit(curriculumId: string, unitId: string): Promise<Lesson[]> {
    const q = query(
        collection(db, CURRICULUMS_COLLECTION, curriculumId, UNITS_COLLECTION, unitId, LESSONS_COLLECTION),
        orderBy('order', 'asc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lesson));
}

export async function getAllLessonsForCurriculum(curriculumId: string): Promise<Lesson[]> {
    const units = await getUnitsForCurriculum(curriculumId);
    if (units.length === 0) return [];

    const allLessons: Lesson[] = [];
    const lessonPromises = units.map(unit => getLessonsForUnit(curriculumId, unit.id));
    const lessonsByUnit = await Promise.all(lessonPromises);

    lessonsByUnit.forEach(lessons => {
        allLessons.push(...lessons);
    });

    return allLessons;
}

export async function getLessonById(curriculumId: string, unitId: string, lessonId: string): Promise<Lesson | null> {
    const docRef = doc(db, CURRICULUMS_COLLECTION, curriculumId, UNITS_COLLECTION, unitId, LESSONS_COLLECTION, lessonId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Lesson;
    }
    return null;
}


export async function addLesson(curriculumId: string, unitId: string, data: Omit<Lesson, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const lessonCollectionRef = collection(db, CURRICULUMS_COLLECTION, curriculumId, UNITS_COLLECTION, unitId, LESSONS_COLLECTION);
    
    const docRef = await addDoc(lessonCollectionRef, {
        ...data,
        quiz: data.quiz || [], // Ensure quiz is an empty array if not provided
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });

    return docRef.id;
}

export async function updateLesson(curriculumId: string, unitId: string, lessonId: string, data: Partial<Omit<Lesson, 'id' | 'createdAt'>>): Promise<void> {
    const docRef = doc(db, CURRICULUMS_COLLECTION, curriculumId, UNITS_COLLECTION, unitId, LESSONS_COLLECTION, lessonId);
    
    const updateData = { ...data, updatedAt: serverTimestamp() };

    await updateDoc(docRef, updateData);
}

export async function duplicateLesson(curriculumId: string, unitId: string, lessonId: string): Promise<void> {
    const originalLesson = await getLessonById(curriculumId, unitId, lessonId);
    if (!originalLesson) {
        throw new Error("Lesson to duplicate not found.");
    }
    
    const { id, createdAt, updatedAt, ...originalData } = originalLesson;

    const newLessonData = {
        ...originalData,
        title: `${originalData.title} (Copy)`,
        slug: `${originalData.slug}-copy-${Date.now()}`,
        order: originalData.order + 1,
    };

    await addLesson(curriculumId, unitId, newLessonData as Omit<Lesson, 'id' | 'createdAt' | 'updatedAt'>);
}


export async function deleteLesson(curriculumId: string, unitId: string, lessonId: string): Promise<void> {
    const docRef = doc(db, CURRICULUMS_COLLECTION, curriculumId, UNITS_COLLECTION, unitId, LESSONS_COLLECTION, lessonId);
    await deleteDoc(docRef);
}


export async function getLessonBySlug(curriculumId: string, unitId: string, lessonSlug: string): Promise<Lesson | null> {
    if (!curriculumId || !unitId || !lessonSlug) return null;
    const q = query(
        collection(db, CURRICULUMS_COLLECTION, curriculumId, UNITS_COLLECTION, unitId, LESSONS_COLLECTION),
        where('slug', '==', lessonSlug),
        limit(1)
    );
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
        const docSnap = querySnapshot.docs[0];
        return { id: docSnap.id, ...docSnap.data() } as Lesson;
    }
    return null;
}

export async function exportLessonsForUnitAsJson(curriculumId: string, unitId: string): Promise<any> {
    const lessons = await getLessonsForUnit(curriculumId, unitId);
    // We only want the core data, not Firestore-specific fields like id, createdAt, updatedAt
    return lessons.map(({ id, createdAt, updatedAt, ...rest }) => rest);
}

export async function importLessonsForUnitFromJson(curriculumId: string, unitId: string, lessonsData: Omit<Lesson, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<void> {
    const batch = writeBatch(db);
    const lessonCollectionRef = collection(db, CURRICULUMS_COLLECTION, curriculumId, UNITS_COLLECTION, unitId, LESSONS_COLLECTION);

    // Get existing lessons to determine what to delete
    const existingLessonsSnapshot = await getDocs(lessonCollectionRef);
    const existingSlugs = new Set(existingLessonsSnapshot.docs.map(doc => doc.data().slug));
    const incomingSlugs = new Set(lessonsData.map(l => l.slug));

    // Delete lessons that are not in the incoming JSON data
    existingLessonsSnapshot.forEach(doc => {
        if (!incomingSlugs.has(doc.data().slug)) {
            batch.delete(doc.ref);
        }
    });

    // Add or update lessons from the incoming JSON data
    for (const lesson of lessonsData) {
        // Find existing doc by slug to reuse its ID and preserve some data
        const existingDoc = existingLessonsSnapshot.docs.find(d => d.data().slug === lesson.slug);
        
        const lessonRef = existingDoc ? doc(lessonCollectionRef, existingDoc.id) : doc(lessonCollectionRef); // Create new doc if not found

        batch.set(lessonRef, {
            ...lesson,
            createdAt: existingDoc?.data().createdAt || serverTimestamp(), // Preserve original creation date
            updatedAt: serverTimestamp(),
        });
    }

    await batch.commit();
}


// --- Level Assessment Functions ---

export async function getLevelAssessments(curriculumId: string): Promise<LevelAssessment[]> {
  const q = query(collection(db, CURRICULUMS_COLLECTION, curriculumId, LEVEL_ASSESSMENTS_COLLECTION));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LevelAssessment));
}

export async function getLevelAssessment(curriculumId: string, levelCode: string): Promise<LevelAssessment | null> {
    const docRef = doc(db, CURRICULUMS_COLLECTION, curriculumId, LEVEL_ASSESSMENTS_COLLECTION, levelCode);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as LevelAssessment;
    }
    return null;
}

export async function updateLevelAssessment(curriculumId: string, levelCode: string, data: Partial<Omit<LevelAssessment, 'id' | 'createdAt'>>): Promise<void> {
    const docRef = doc(db, CURRICULUMS_COLLECTION, curriculumId, LEVEL_ASSESSMENTS_COLLECTION, levelCode);
    const existingDoc = await getDoc(docRef);
    if (existingDoc.exists()) {
        await updateDoc(docRef, {
            ...data,
            updatedAt: serverTimestamp(),
        });
    } else {
         await setDoc(docRef, {
            ...data,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });
    }
}

// --- Certificate Functions ---

export async function createCertificate(
    userId: string,
    userName: string,
    curriculumId: string,
    trackName: string
): Promise<string> {
    // Check if a certificate already exists for this user and track
    const q = query(
        collection(db, CERTIFICATES_COLLECTION),
        where('userId', '==', userId),
        where('curriculumId', '==', curriculumId),
        limit(1)
    );
    const existingCerts = await getDocs(q);
    if (!existingCerts.empty) {
        console.log(`Certificate already exists for user ${userId} on track ${curriculumId}. Skipping creation.`);
        return existingCerts.docs[0].id;
    }
    
    // Generate a unique, human-readable ID
    const randomPart = Math.random().toString(36).substring(2, 10).toUpperCase();
    const certificateId = `LVC-${randomPart}`;

    const newCertRef = doc(db, CERTIFICATES_COLLECTION, certificateId);
    
    await setDoc(newCertRef, {
        userId,
        userName,
        curriculumId,
        trackName,
        completionDate: Timestamp.now(),
        status: 'active', // 'active' or 'revoked'
    });
    
    return certificateId;
}

export async function getCertificates(): Promise<Certificate[]> {
    const q = query(collection(db, CERTIFICATES_COLLECTION), orderBy('completionDate', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Certificate));
}

export async function getCertificateById(certificateId: string): Promise<Certificate | null> {
    const docRef = doc(db, CERTIFICATES_COLLECTION, certificateId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Certificate;
    }
    return null;
}

export async function getCertificateForUserTrack(userId: string, curriculumId: string): Promise<Certificate | null> {
    const q = query(
        collection(db, CERTIFICATES_COLLECTION),
        where('userId', '==', userId),
        where('curriculumId', '==', curriculumId),
        limit(1)
    );
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
        const docSnap = querySnapshot.docs[0];
        return { id: docSnap.id, ...docSnap.data() } as Certificate;
    }
    return null;
}

export async function updateCertificate(certificateId: string, data: Partial<Omit<Certificate, 'id' | 'completionDate' | 'userId' | 'curriculumId'>>): Promise<void> {
    const docRef = doc(db, CERTIFICATES_COLLECTION, certificateId);
    await updateDoc(docRef, data);
}

export async function deleteCertificate(certificateId: string): Promise<void> {
    const docRef = doc(db, CERTIFICATES_COLLECTION, certificateId);
    await deleteDoc(docRef);
}
