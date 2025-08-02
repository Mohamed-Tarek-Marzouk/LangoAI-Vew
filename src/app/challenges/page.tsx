/**
 * @fileOverview This component renders the main Challenges page.
 * It fetches the user's real-time challenge progress from the Auth context
 * and displays daily and weekly challenges in separate sections.
 * It also includes a skeleton loading state for a better user experience.
 */

'use client';

import { useState, useEffect } from 'react';
import { MainSidebar } from '@/components/layout/main-sidebar';
import { Header } from '@/components/layout/header';
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
} from '@/components/ui/sidebar';
import { ChallengeCard } from '@/components/challenge-card';
import { getChallenges } from '@/lib/challenges-service';
import type { Challenge } from '@/lib/curriculum/types';
import { useAuth } from '@/context/user-stats-context';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * A skeleton component shown while challenge data is loading.
 * This improves the perceived performance and user experience.
 */
const ChallengeSectionSkeleton = () => (
    <div>
        <Skeleton className="h-8 w-48 mb-4" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
        </div>
    </div>
);

/**
 * The main component for the challenges page.
 * It dynamically renders daily and weekly challenges and their progress.
 */
export default function ChallengesPage() {
  const { userProfile, loading } = useAuth();
  const [challenges, setChallenges] = useState<Challenge[]>([]);

  useEffect(() => {
    const fetchChallenges = async () => {
        try {
            const allChallenges = await getChallenges();
            // Filter only published challenges for the user view
            setChallenges(allChallenges.filter(c => c.published));
        } catch (error) {
            console.error("Failed to load challenges for display:", error);
        }
    }
    fetchChallenges();
  }, []);


  /**
   * A helper function to get the current progress for a specific challenge.
   * This centralizes the logic for retrieving progress values.
   * @param challenge - The challenge object to get progress for.
   * @returns The user's current progress for that challenge.
   */
  const getChallengeProgress = (challenge: Challenge): number => {
    if (!userProfile) return 0;

    if (challenge.id === 'consistent_learner') {
      return userProfile.streak || 0;
    }

    return userProfile.challengeProgress?.[challenge.id]?.progress || 0;
  };
  
  // Display a full-page skeleton loader while the user profile is being fetched.
  if (loading) {
     return (
        <SidebarProvider>
            <Sidebar>
                <MainSidebar />
            </Sidebar>
            <SidebarInset>
                <div className="flex flex-col h-svh">
                <Header />
                <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8">
                     <div className="space-y-2">
                        <Skeleton className="h-10 w-64" />
                        <Skeleton className="h-4 w-96" />
                    </div>
                    <ChallengeSectionSkeleton />
                    <ChallengeSectionSkeleton />
                </main>
                </div>
            </SidebarInset>
        </SidebarProvider>
     )
  }

  const dailyChallenges = challenges.filter(c => c.category?.toLowerCase() === 'daily');
  const weeklyChallenges = challenges.filter(c => c.category?.toLowerCase() === 'weekly');
  const otherChallenges = challenges.filter(c => c.category?.toLowerCase() !== 'daily' && c.category?.toLowerCase() !== 'weekly');

  return (
    <SidebarProvider>
      <Sidebar>
        <MainSidebar />
      </Sidebar>
      <SidebarInset>
        <div className="flex flex-col h-svh">
          <Header />
          <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8">
            <div className="space-y-2">
              <h1 className="font-headline text-3xl md:text-4xl font-bold">
                Challenges
              </h1>
              <p className="text-muted-foreground">
                Test your skills with daily and weekly challenges to earn extra rewards.
              </p>
            </div>
            
            <section className="space-y-6">
              {dailyChallenges.length > 0 && (
                  <div>
                    <h2 className="font-headline text-2xl font-semibold mb-4">
                      Daily Challenges
                    </h2>
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {dailyChallenges.map((challenge) => (
                        <ChallengeCard
                          key={challenge.id}
                          progress={getChallengeProgress(challenge)}
                          {...challenge}
                        />
                      ))}
                    </div>
                  </div>
              )}

              {weeklyChallenges.length > 0 && (
                  <div>
                    <h2 className="font-headline text-2xl font-semibold mb-4">
                      Weekly Challenges
                    </h2>
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {weeklyChallenges.map((challenge) => (
                        <ChallengeCard
                          key={challenge.id}
                          progress={getChallengeProgress(challenge)}
                          {...challenge}
                        />
                      ))}
                    </div>
                  </div>
              )}

              {otherChallenges.length > 0 && (
                   <div>
                    <h2 className="font-headline text-2xl font-semibold mb-4">
                      General Challenges
                    </h2>
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {otherChallenges.map((challenge) => (
                        <ChallengeCard
                          key={challenge.id}
                          progress={getChallengeProgress(challenge)}
                          {...challenge}
                        />
                      ))}
                    </div>
                  </div>
              )}
            </section>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
