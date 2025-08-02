/**
 * @fileOverview This component renders the Item Shop page.
 * It displays a list of purchasable items from Firestore,
 * and handles the logic for buying them using user-earned coins.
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
import { useAuth } from '@/context/user-stats-context';
import { Coins, Snowflake, HeartPulse, Loader2, BookOpen, HelpCircle, Award, Target, Trophy } from 'lucide-react';
import { ShopItemCard } from '@/components/shop-item-card';
import { useToast } from '@/hooks/use-toast';
import { getPublishedShopItems } from '@/lib/shop-service';
import { getPublishedCurriculums } from '@/lib/curriculum-service';
import type { ShopItem, Curriculum } from '@/lib/curriculum/types';
import { Skeleton } from '@/components/ui/skeleton';
import { learningTracksData } from '@/lib/learning-tracks';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card';


const ShopItemSkeleton = () => (
    <div className="space-y-4 rounded-lg border p-4">
        <div className="flex items-start gap-4">
            <Skeleton className="h-12 w-12 rounded-lg" />
            <div className="flex-1 space-y-2">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/2" />
            </div>
        </div>
        <div className="flex justify-between items-center pt-4">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-10 w-24" />
        </div>
    </div>
);

// Define icons for specific shop items
const itemIcons: { [key: string]: React.ElementType } = {
  'streak-freeze': Snowflake,
  'unit-quiz-retake': Award,
  'level-assessment-retake': Target,
  'final-exam-retake': Trophy,
};
const DefaultIcon = HelpCircle;

/**
 * The main component for the Shop page.
 */
export default function ShopPage() {
  const { userProfile, purchaseItem, purchaseCurriculum, loading: authLoading } = useAuth();
  const { toast } = useToast();
  
  const [shopItems, setShopItems] = useState<ShopItem[]>([]);
  const [purchasableTracks, setPurchasableTracks] = useState<Curriculum[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filter items into categories based on their IDs
  const powerUps = shopItems.filter(item => item.id.includes('streak-freeze'));
  const quizRetries = shopItems.filter(item => item.id.includes('retake'));

  useEffect(() => {
    const fetchAllShopData = async () => {
        if (!userProfile) return;
        setIsLoading(true);
        try {
            const [items, tracks] = await Promise.all([
                getPublishedShopItems(),
                getPublishedCurriculums()
            ]);
            
            setShopItems(items);

            const unlockedTrackIds = userProfile.unlockedCurriculumIds || [];
            // Filter out tracks the user has already unlocked.
            const availableTracks = tracks.filter(track => 
                !unlockedTrackIds.includes(track.id)
            );
            setPurchasableTracks(availableTracks);

        } catch (error) {
            console.error("Failed to fetch shop data:", error);
            toast({ title: "Error", description: "Could not load shop items.", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };
    if (!authLoading) {
        fetchAllShopData();
    }
  }, [toast, authLoading, userProfile]);

  const coins = userProfile?.coins ?? 0;
  
  const handleBuyItem = async (itemId: string, price: number) => {
    try {
        await purchaseItem(itemId, price);
        const item = shopItems.find(i => i.id === itemId);
        toast({
            title: 'Purchase Successful!',
            description: `You bought a ${item?.name}.`,
        });
    } catch (error) {
        const err = error as Error;
        toast({
            title: 'Purchase Failed',
            description: err.message,
            variant: 'destructive',
        });
    }
  };

  const handleBuyTrack = async (track: Curriculum) => {
    try {
        await purchaseCurriculum(track.id, track.price ?? 0);
        toast({
            title: 'Track Unlocked!',
            description: `You can now start the "${track.title}" learning track.`,
        });
    } catch (error) {
        const err = error as Error;
        toast({
            title: 'Purchase Failed',
            description: err.message,
            variant: 'destructive',
        });
    }
  };

  const getIsItemDisabled = (item: ShopItem): boolean => {
    if (!userProfile) return true;
    if (coins < item.price) return true;
    if (item.id === 'streak-freeze' && (userProfile.streakFreezes ?? 0) >= 2) return true;
    // Add logic for other item limits if needed
    return false;
  };
  
  const getIsTrackDisabled = (track: Curriculum): boolean => {
      if (!userProfile) return true;
      if (coins < (track.price ?? 0)) return true;
      if (userProfile.unlockedCurriculumIds?.includes(track.id)) return true;
      return false;
  }

  const getItemCount = (item: ShopItem): number | undefined => {
    if (!userProfile) return undefined;
    const itemMap: { [key: string]: number | undefined } = {
        'streak-freeze': userProfile.streakFreezes,
        'unit-quiz-retake': userProfile.unitQuizRetakesAvailable,
        'level-assessment-retake': userProfile.levelAssessmentRetakesAvailable,
        'final-exam-retake': userProfile.finalExamRetakesAvailable,
    };
    return itemMap[item.id];
  };

  const renderItems = (itemsToRender: ShopItem[]) => (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
            <>
                <ShopItemSkeleton />
                <ShopItemSkeleton />
            </>
        ) : (
            itemsToRender.map((item) => (
            <ShopItemCard
                key={item.id}
                icon={itemIcons[item.id] || DefaultIcon}
                title={item.name}
                description={item.description}
                price={item.price}
                onBuy={() => handleBuyItem(item.id, item.price)}
                disabled={getIsItemDisabled(item)}
                count={getItemCount(item)}
            />
            ))
        )}
        {(!isLoading && itemsToRender.length === 0) && (
            <p className="col-span-full text-center text-muted-foreground py-10">This section is empty. Check back later!</p>
        )}
    </div>
  )

  return (
    <SidebarProvider>
      <Sidebar>
        <MainSidebar />
      </Sidebar>
      <SidebarInset>
        <div className="flex flex-col h-svh">
          <Header />
          <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8">
            <div className="flex flex-wrap justify-between items-center gap-4">
              <div className="space-y-2">
                <h1 className="font-headline text-3xl md:text-4xl font-bold">
                  Item Shop
                </h1>
                <p className="text-muted-foreground">
                  Use your coins to buy power-ups and unlock new learning tracks.
                </p>
              </div>
              {userProfile ? (
                 <div className="flex items-center gap-2 bg-secondary/50 p-3 rounded-lg border">
                    <Coins className="w-6 h-6 text-[hsl(var(--chart-2))]" />
                    <span className="text-xl font-bold">{coins.toLocaleString()}</span>
                </div>
              ) : (
                <Skeleton className="h-12 w-28" />
              )}
            </div>
            
            <Tabs defaultValue="tracks" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="tracks">Learning Tracks</TabsTrigger>
                    <TabsTrigger value="quiz-retries">Quiz Retries</TabsTrigger>
                    <TabsTrigger value="power-ups">Power-Ups</TabsTrigger>
                </TabsList>

                <TabsContent value="tracks" className="mt-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Available Learning Tracks</CardTitle>
                            <CardDescription>Purchase a new track to start a new learning journey.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                                {isLoading ? (
                                    <>
                                        <ShopItemSkeleton />
                                        <ShopItemSkeleton />
                                    </>
                                ) : (
                                    purchasableTracks.map((track) => {
                                        const staticData = learningTracksData.find(t => t.curriculumId === track.id);
                                        return (
                                            <ShopItemCard
                                                key={track.id}
                                                icon={staticData?.icon || BookOpen}
                                                title={track.title}
                                                description={track.description}
                                                price={track.price ?? 0}
                                                onBuy={() => handleBuyTrack(track)}
                                                disabled={getIsTrackDisabled(track)}
                                            />
                                        )
                                    })
                                )}
                                {(!isLoading && purchasableTracks.length === 0) && (
                                    <p className="col-span-full text-center text-muted-foreground py-10">You have unlocked all available learning tracks!</p>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                 <TabsContent value="quiz-retries" className="mt-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Quiz Retries</CardTitle>
                            <CardDescription>Get a second chance on challenging quizzes.</CardDescription>
                        </CardHeader>
                        <CardContent>
                           {renderItems(quizRetries)}
                        </CardContent>
                    </Card>
                </TabsContent>
                
                <TabsContent value="power-ups" className="mt-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Power-Ups</CardTitle>
                            <CardDescription>Get an edge with these useful items.</CardDescription>
                        </CardHeader>
                        <CardContent>
                           {renderItems(powerUps)}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
