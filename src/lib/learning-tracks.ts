/**
 * @fileOverview This file centralizes the definitions for all available learning tracks.
 * This makes the track data reusable and easy to manage across different parts of the application.
 */

import { Stethoscope, Code, Briefcase, Plane, LucideIcon } from 'lucide-react';

/**
 * Defines the structure for a single learning track object.
 */
export type LearningTrack = {
  title: string;
  description: string;
  icon: LucideIcon;
  curriculumId: string; // Serves as both the unique ID in Firestore and the slug for the URL.
  professions: string[];
};

/**
 * A static array containing the data for all learning tracks offered in the application.
 * The `curriculumId` here MUST match the ID of the curriculum document in Firestore.
 */
export const learningTracksData: LearningTrack[] = [
  {
    title: 'Medical English',
    description:
      'Master medical terminology, patient communication, and clinical documentation.',
    icon: Stethoscope,
    curriculumId: 'medicine',
    professions: ['Doctor'],
  },
  {
    title: 'Technical English for Engineers',
    description:
      'Enhance your technical vocabulary, code documentation, and team collaboration skills.',
    icon: Code,
    curriculumId: 'engineering',
    professions: ['Engineer'],
  },
  {
    title: 'Business English',
    description:
      'Excel in negotiations, presentations, and professional correspondence.',
    icon: Briefcase,
    curriculumId: 'business',
    professions: ['Business', 'Freelancer', 'Student'],
  },
  {
    title: 'Aviation English',
    description:
      'Learn essential communication for pilots, air traffic controllers, and cabin crew.',
    icon: Plane,
    curriculumId: 'aviation',
    professions: [], // No corresponding onboarding profession yet
  },
];
