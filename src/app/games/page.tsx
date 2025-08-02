/**
 * @fileOverview This component renders the "Games" page.
 * It now dynamically populates games directly from the user's unlocked
 * lesson content, such as vocabulary and grammar sections.
 */

'use client';

import { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { MainSidebar } from '@/components/layout/main-sidebar';
import { Header } from '@/components/layout/header';
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
} from '@/components/ui/sidebar';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/user-stats-context';
import { getUnitsForCurriculum, getLessonsForUnit } from '@/lib/curriculum-service';
import type { Lesson, VocabularyItem, GrammarRule } from '@/lib/curriculum/types';

const FlashcardGame = dynamic(() => import('@/components/games/flashcard-game').then(mod => mod.FlashcardGame), { ssr: false, loading: () => <Loader2 className="animate-spin" /> });
const GrammarBuilderGame = dynamic(() => import('@/components/games/grammar-builder-game').then(mod => mod.GrammarBuilderGame), { ssr: false, loading: () => <Loader2 className="animate-spin" /> });
const SpellingChallengeGame = dynamic(() => import('@/components/games/spelling-challenge-game').then(mod => mod.SpellingChallengeGame), { ssr: false, loading: () => <Loader2 className="animate-spin" /> });

type SpellingChallenge = {
    term: string;
    translation: string;
};

/**
 * The main component for the Games page.
 * It manages game selection and state.
 */
export default function GamesPage() {
  const { toast } = useToast();
  const { userProfile, loading: authLoading } = useAuth();
  
  const [vocabulary, setVocabulary] = useState<VocabularyItem[] | null>(null);
  const [grammarRules, setGrammarRules] = useState<GrammarRule[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // This effect fetches all relevant lesson content when the component mounts
  // or when the user profile is loaded.
  useEffect(() => {
    const fetchLessonContent = async () => {
      if (!userProfile?.learningPlans) {
        setVocabulary([]);
        setGrammarRules([]);
        setIsLoading(false);
        return;
      }
      
      setIsLoading(true);
      try {
        const curriculumId = Object.keys(userProfile.learningPlans)[0];
        if (!curriculumId) {
            throw new Error("User has no active curriculum.");
        }
        
        const allUnits = await getUnitsForCurriculum(curriculumId);
        const currentUnitId = userProfile.learningPlans[curriculumId]?.currentUnitId;
        const currentUnit = allUnits.find(u => u.id === currentUnitId);
        
        if (!currentUnit) {
            console.error(`Data inconsistency: User's current unit ID "${currentUnitId}" was not found in curriculum "${curriculumId}". Falling back to an empty state.`);
            setVocabulary([]);
            setGrammarRules([]);
            setIsLoading(false);
            return;
        }

        const accessibleUnitIds = allUnits
            .filter(u => u.order <= currentUnit.order)
            .map(u => u.id);
        
        const lessonPromises = accessibleUnitIds.map(unitId => getLessonsForUnit(curriculumId, unitId));
        const lessonsByUnit = await Promise.all(lessonPromises);
        const allAccessibleLessons = lessonsByUnit.flat();

        const allVocab = allAccessibleLessons.flatMap(lesson => lesson.vocabulary || []);
        const allGrammar = allAccessibleLessons.flatMap(lesson => lesson.grammar || []);

        setVocabulary(allVocab);
        setGrammarRules(allGrammar);

      } catch (error) {
        console.error('Failed to fetch lesson content for games:', error);
        toast({
          title: 'Error Loading Games',
          description: 'Could not load practice content from your curriculum. Please try again later.',
          variant: 'destructive',
        });
        setVocabulary([]);
        setGrammarRules([]);
      } finally {
        setIsLoading(false);
      }
    };

    if (!authLoading && userProfile) {
      fetchLessonContent();
    }
  }, [authLoading, userProfile, toast]);

  const spellingChallenges: SpellingChallenge[] = useMemo(() => {
    return vocabulary?.map(v => ({ term: v.term, translation: v.translation })) || [];
  }, [vocabulary]);


  const renderGameContent = (gameType: 'flashcard' | 'grammar' | 'spelling') => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center gap-4 min-h-[400px]">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading your games...</p>
        </div>
      );
    }

    if (gameType === 'flashcard') {
      if (vocabulary && vocabulary.length > 0) {
        return <FlashcardGame deck={vocabulary} />;
      }
      return (
        <div className="text-center text-muted-foreground max-w-md mx-auto py-10">
           <p className="font-semibold">No Flashcards Available</p>
           <p className="mt-2">Your unlocked lessons don't have any vocabulary in the "New Words" section yet. Complete more lessons to build your deck!</p>
        </div>
      );
    }
    
    if (gameType === 'grammar') {
      if (grammarRules && grammarRules.length > 0) {
        return <GrammarBuilderGame rules={grammarRules} />;
      }
      return (
        <div className="text-center text-muted-foreground max-w-md mx-auto py-10">
           <p className="font-semibold">No Grammar Games Available</p>
           <p className="mt-2">Your unlocked lessons don't have any sentences in the "Grammar Focus" section. Check back later!</p>
        </div>
      );
    }

    if (gameType === 'spelling') {
      if (spellingChallenges && spellingChallenges.length > 0) {
        return <SpellingChallengeGame challenges={spellingChallenges} />;
      }
      return (
        <div className="text-center text-muted-foreground max-w-md mx-auto py-10">
           <p className="font-semibold">No Spelling Challenges Available</p>
           <p className="mt-2">Your unlocked lessons don't have any vocabulary in the "New Words" section to practice spelling with.</p>
        </div>
      );
    }
  };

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
                Practice Zone
              </h1>
              <p className="text-muted-foreground">
                Sharpen your skills with fun and interactive games based on your lessons.
              </p>
            </div>
            
            <Tabs defaultValue="flashcards">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="flashcards">Flashcards</TabsTrigger>
                    <TabsTrigger value="grammar-builder">Grammar Builder</TabsTrigger>
                    <TabsTrigger value="spelling-challenge">Spelling Challenge</TabsTrigger>
                </TabsList>
                <TabsContent value="flashcards">
                    <Card className="mt-4">
                        <CardContent className="p-6">
                            <div className="flex justify-center items-center min-h-[400px]">
                                {renderGameContent('flashcard')}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="grammar-builder">
                    <Card className="mt-4">
                         <CardContent className="p-6">
                            <div className="flex justify-center items-center min-h-[400px]">
                                {renderGameContent('grammar')}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
                 <TabsContent value="spelling-challenge">
                    <Card className="mt-4">
                         <CardContent className="p-6">
                            <div className="flex justify-center items-center min-h-[400px]">
                                {renderGameContent('spelling')}
                            </div>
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
