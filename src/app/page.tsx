/**
 * @fileOverview This is the main homepage of the application.
 * It welcomes the user and displays a list of available learning tracks.
 * The progress for each track is fetched from the user's profile.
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
import { LearningTrackCard } from '@/components/learning-track-card';
import { useAuth } from '@/context/user-stats-context';
import { getPublishedCurriculums } from '@/lib/curriculum-service';
import type { Curriculum } from '@/lib/curriculum/types';
import { learningTracksData } from '@/lib/learning-tracks'; // Used for icons
import { BookOpen, LucideIcon, ShoppingCart } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

// Combine dynamic data from Firestore with static data (like icons)
type DisplayTrack = Curriculum & {
  icon: LucideIcon;
  progress: number;
};

const LearningTrackSkeleton = () => (
  <div className="space-y-4">
    <div className="flex items-center gap-4">
      <Skeleton className="h-12 w-12 rounded-lg" />
      <Skeleton className="h-6 w-1/2" />
    </div>
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-4 w-3/4" />
    <Skeleton className="h-10 w-full mt-4" />
  </div>
);

/**
 * The main component for the Home page.
 */
export default function Home() {
  const { userProfile, loading: authLoading } = useAuth();
  const [learningTracks, setLearningTracks] = useState<DisplayTrack[]>([]);
  const [isLoadingTracks, setIsLoadingTracks] = useState(true);

  useEffect(() => {
    async function fetchAndProcessTracks() {
      if (!userProfile?.unlockedCurriculumIds) {
        setIsLoadingTracks(false);
        return;
      };
      setIsLoadingTracks(true);

      try {
        const publishedCurriculums = await getPublishedCurriculums();

        // Filter to show only the tracks the user has unlocked.
        const unlockedTracks = publishedCurriculums.filter((curriculum) => 
          userProfile.unlockedCurriculumIds?.includes(curriculum.id)
        );

        // Combine with static data to get icons and add progress
        const displayTracks = unlockedTracks.map((curriculum) => {
          const staticData = learningTracksData.find(
            (t) => t.curriculumId === curriculum.id
          );
          return {
            ...curriculum,
            icon: staticData?.icon || BookOpen,
            progress: userProfile.trackProgress?.[curriculum.id] || 0,
          };
        });

        setLearningTracks(displayTracks);
      } catch (error) {
        console.error("Failed to fetch learning tracks:", error);
        // Optionally show a toast message
      } finally {
        setIsLoadingTracks(false);
      }
    }

    if (!authLoading) {
      fetchAndProcessTracks();
    }
  }, [userProfile, authLoading]);


  return (
    <SidebarProvider>
      <Sidebar>
        <MainSidebar />
      </Sidebar>
      <SidebarInset>
        <div className="flex flex-col h-svh">
          <Header />
          <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8">
            {/* Page Header */}
            <div className="space-y-2">
              <h1 className="font-headline text-3xl md:text-4xl font-bold">
                {/* Personalize the welcome message with the user's first name if available. */}
                Welcome back{userProfile?.name ? `, ${userProfile.name.split(' ')[0]}` : ''}!
              </h1>
              <p className="text-muted-foreground">
                Here are your available learning tracks. Pick one to start learning!
              </p>
            </div>

            {/* Learning Tracks Section */}
            <section>
              <h2 className="font-headline text-2xl font-semibold mb-4">
                Your Learning Tracks
              </h2>
              {isLoadingTracks || authLoading ? (
                 <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                   <LearningTrackSkeleton />
                   <LearningTrackSkeleton />
                 </div>
              ) : learningTracks.length > 0 ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {learningTracks.map((track) => (
                    <LearningTrackCard
                      key={track.id}
                      title={track.title}
                      description={track.description}
                      icon={track.icon}
                      progress={track.progress}
                      curriculumId={track.id}
                    />
                  ))}
                </div>
              ) : (
                <Card className="bg-primary/5 border-primary/20 text-center p-8">
                  <CardHeader>
                    <ShoppingCart className="mx-auto h-12 w-12 text-primary" />
                    <CardTitle className="mt-4">Start Your Learning Journey!</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground max-w-md mx-auto">
                      You have <span className="font-bold text-foreground">{userProfile?.coins ?? 0} coins</span> to spend. Visit the shop to unlock your first learning track and begin your adventure.
                    </p>
                    <Button asChild className="mt-6">
                      <Link href="/shop">Go to Shop</Link>
                    </Button>
                  </CardContent>
                </Card>
              )}
            </section>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
