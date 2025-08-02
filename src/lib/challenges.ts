/**
 * @fileOverview Defines the structure and data for all challenges in the app.
 * This centralized file makes it easy to add, remove, or update challenges
 * without searching through multiple components.
 */

import { BrainCircuit, CalendarDays, Gamepad2, Star, Target, Trophy } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/**
 * Defines the structure for a single challenge object.
 */
export type Challenge = {
  id: string; // A unique identifier for the challenge.
  type: 'daily' | 'weekly'; // The reset cycle for the challenge.
  icon: LucideIcon; // The icon to be displayed for this challenge.
  title: string; // The user-facing title of the challenge.
  description: string; // A brief explanation of how to complete the challenge.
  coinReward: number; // The amount of coins awarded upon completion.
  goal: number; // The target value required to complete the challenge.
};

/**
 * A map of all challenges in the application, keyed by their unique ID.
 * This allows for easy lookup and management of challenges.
 */
export const challenges: Record<string, Challenge> = {
  // --- Daily Challenges ---
  first_lesson: {
    id: 'first_lesson',
    type: 'daily',
    icon: Target,
    title: 'First Lesson of the Day',
    description: 'Complete one lesson to get a head start.',
    coinReward: 10,
    goal: 1,
  },
  quiz_master: {
    id: 'quiz_master',
    type: 'daily',
    icon: BrainCircuit,
    title: 'Quiz Master',
    description: 'Score 80% or higher on any quiz.',
    coinReward: 15,
    goal: 1,
  },

  // --- Weekly Challenges ---
  track_specialist: {
    id: 'track_specialist',
    type: 'weekly',
    icon: Star,
    title: 'Track Specialist',
    description: 'Complete 5 lessons in a single week.',
    coinReward: 50,
    goal: 5,
  },
  perfect_score: {
    id: 'perfect_score',
    type: 'weekly',
    icon: Trophy,
    title: 'Perfect Score',
    description: 'Get 100% on 3 different quizzes this week.',
    coinReward: 25,
    goal: 3,
  },
  game_enthusiast: {
    id: 'game_enthusiast',
    type: 'weekly',
    icon: Gamepad2,
    title: 'Game Enthusiast',
    description: 'Play 5 games (Flashcards or Quizzes) in one week.',
    coinReward: 25,
    goal: 5,
  },
  // Note: This challenge's progress is tied to the user's main `streak` stat
  // in the user profile, rather than a separate counter.
  consistent_learner: {
    id: 'consistent_learner',
    type: 'weekly',
    icon: CalendarDays,
    title: 'Consistent Learner',
    description: 'Maintain a learning streak of 5.',
    coinReward: 100,
    goal: 5,
  },
};

/**
 * A helper function to get an array of challenges filtered by their type.
 * @param {'daily' | 'weekly'} type - The type of challenges to retrieve.
 * @returns {Challenge[]} An array of Challenge objects matching the specified type.
 */
export const getChallengesByType = (type: 'daily' | 'weekly'): Challenge[] => {
  return Object.values(challenges).filter((c) => c.type === type);
};
