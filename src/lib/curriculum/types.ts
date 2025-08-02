/**
 * @fileOverview This file defines the TypeScript types for the curriculum and games
 * structure using a Firestore-native data model.
 */

import { type Timestamp } from 'firebase/firestore';

// --- Onboarding & System Settings ---

export type OnboardingQuestion = {
  id: string;
  questionText: string;
  type: 'multiple-choice' | 'text' | 'profession-select';
  fieldName: string; 
  options?: string[];
  order: number;
  required: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type SystemSettings = {
    onboardingQuizEnabled?: boolean;
    placementTestEnabled?: boolean;
    googleAuthEnabled?: boolean;
    emailAuthEnabled?: boolean;
    emailVerificationRequired?: boolean;
    defaultStartingCoins?: number;
    unifiedTrackPrice?: number;
    ttsEnabled?: boolean;
};

// --- Lesson-specific Types ---

export type QuizQuestion = {
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
};

export type VocabularyItem = {
    term: string;
    translation: string;
};

export type GrammarRule = {
    rule: string;
    example: string;
}

export type Lesson = {
  id: string;
  title: string;
  slug: string;
  order: number;
  mainContent: string;
  vocabulary?: VocabularyItem[];
  grammar: GrammarRule[];
  grammarTopic?: string;
  quiz: QuizQuestion[];
  audioEmbedCode?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

// --- Curriculum Hierarchy Types ---

export type Unit = {
  id: string;
  title: string;
  unitCode: string;
  description?: string;
  order: number;
  lessons?: Lesson[];
  finalQuiz?: QuizQuestion[];
  passPercentage?: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type Curriculum = {
  id: string;
  title: string;
  description: string;
  level: string;
  published: boolean;
  professions: string[];
  price?: number;
  finalExam?: QuizQuestion[];
  finalExamPassPercentage?: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type LevelAssessment = {
    id: string; // The level code, e.g., "A0"
    questions: QuizQuestion[];
    passPercentage: number;
    createdAt: Timestamp;
    updatedAt: Timestamp;
}

export type Certificate = {
    id: string;
    userId: string;
    userName: string;
    curriculumId: string;
    trackName: string;
    completionDate: Timestamp;
    status: 'active' | 'revoked';
};

// --- Game-related Types ---

export type Flashcard = {
    lessonId: string; // Foreign key to the lesson
    term: string;
    translation: string;
    imageUrl: string;
};

export type Game = {
    id: string;
    lessonId: string;
    type: 'flashcard' | 'grammar-builder' | 'spelling-challenge' | 'listening-mcq';
    cards?: Flashcard[]; // For flashcard game
    sentence?: string; // For grammar builder
    challenges?: SpellingChallenge[]; // For spelling challenge
    correctAnswer?: string; // For listening mcq
    options?: string[]; // For listening mcq
    audioUrl?: string; // For listening mcq
    createdAt: Timestamp;
    updatedAt: Timestamp;
};

export type SpellingChallenge = {
    term: string;
    translation: string;
};

// --- Challenge & Economy Types ---

export type Challenge = {
  id: string;
  title: string;
  description: string;
  category: string;
  goal: number;
  coinReward: number;
  published: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type RewardSettings = {
    lessonCompletion: number;
    quizAfterLesson: number;
    finalQuizCompletion: number;
    levelAssessmentCompletion: number;
    finalTrackExamCompletion: number;
    flashcardSetCompletion: number;
};

export type ShopItem = {
    id: string;
    name: string;
    description: string;
    price: number;
    published: boolean;
    createdAt: Timestamp;
    updatedAt: Timestamp;
};

// --- User Profile Types ---

export type UserProfile = {
  name: string;
  email: string;
  profession?: string;
  photoURL?: string;
  isAdmin?: boolean;
  streak: number;
  coins: number;
  streakFreezes: number;
  unitQuizRetakesAvailable?: number;
  levelAssessmentRetakesAvailable?: number;
  finalExamRetakesAvailable?: number;
  trackProgress: {
    [track: string]: number;
  };
  challengeProgress: {
    [challengeId: string]: ChallengeProgress;
  };
  challengesLastReset: {
    daily: Timestamp;
    weekly: Timestamp;
  };
  learningPlans?: {
    [curriculumId: string]: {
      currentUnitId: string;
    };
  };
  unlockedCurriculumIds?: string[];
  lessonProgress?: {
    [lessonId: string]: LessonProgress;
  };
  unitProgress?: {
    [unitId: string]: UnitProgress;
  };
  levelAssessmentProgress?: {
      [levelCode: string]: LevelAssessmentProgress;
  };
  finalExamProgress?: {
      [curriculumId: string]: FinalExamProgress;
  };
  // Certificate Verification
  isVerifiedForCertificate?: boolean;
  certificateFullName?: string;
  fatherName?: string;
  dateOfBirth?: string;
  country?: string;
  completedFlashcardSets?: string[];
  completedGrammarTopics?: string[];
};


export type ChallengeProgress = {
  progress: number;
};

export type LessonProgress = {
  completed: boolean;
  quizScore: number | null;
  feedback?: {
    rating: number;
    comment: string;
    submittedAt: Timestamp;
  };
};

export type UnitProgress = {
  finalQuizAttempts: number;
  passedQuiz: boolean;
};

export type LevelAssessmentProgress = {
  passed: boolean;
  score: number;
  attempts: number;
};

export type FinalExamProgress = {
    passed: boolean;
    score: number;
    attempts: number;
}
