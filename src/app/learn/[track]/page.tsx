/**
 * @fileOverview This component renders the full curriculum overview for a learning track.
 * It fetches all units and their corresponding lessons, displaying them in a
 * hierarchical accordion structure for clear navigation. It also handles locking
 * future units until the current one is sufficiently completed, and displays
 * Level Assessment challenges.
 */

'use client';

import { useAuth } from '@/context/user-stats-context';
import { useParams, useRouter } from 'next/navigation';
import { MainSidebar } from '@/components/layout/main-sidebar';
import { Header } from '@/components/layout/header';
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
} from '@/components/ui/sidebar';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { CheckCircle, BookOpen, Loader2, Lock, Award, ArrowRight, Trophy } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useEffect, useState, useMemo } from 'react';
import { getLessonsForUnit, getCurriculum, getUnitsForCurriculum } from '@/lib/curriculum-service';
import type { Lesson, Unit, Curriculum } from '@/lib/curriculum/types';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

type UnitWithLessons = Unit & { lessons: Lesson[] };

const CurriculumSkeleton = () => (
  <div className="space-y-4">
    {[...Array(3)].map((_, i) => (
        <div key={i} className="space-y-2 rounded-lg border p-4">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
        </div>
    ))}
  </div>
);

export default function LearnTrackPage() {
  const { userProfile, loading: authLoading } = useAuth();
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();

  const [curriculum, setCurriculum] = useState<Curriculum | null>(null);
  const [unitsWithLessons, setUnitsWithLessons] = useState<UnitWithLessons[]>([]);
  const [isLoadingContent, setIsLoadingContent] = useState(true);
  
  const curriculumId = Array.isArray(params.track) ? params.track[0] : params.track as string;

  useEffect(() => {
    if (authLoading || !userProfile) return;

    const fetchFullCurriculum = async () => {
        setIsLoadingContent(true);
        try {
            const curriculumData = await getCurriculum(curriculumId);
            if (!curriculumData) {
                toast({ title: "Track not found", description: "This learning track does not exist.", variant: "destructive" });
                router.push('/');
                return;
            }
            setCurriculum(curriculumData);

            const units = await getUnitsForCurriculum(curriculumId);
            if (units.length === 0) {
                setUnitsWithLessons([]);
                setIsLoadingContent(false);
                return;
            }

            const unitsWithLessonsData = await Promise.all(
                units.map(async (unit) => {
                    const lessons = await getLessonsForUnit(curriculumId, unit.id);
                    return { ...unit, lessons };
                })
            );

            setUnitsWithLessons(unitsWithLessonsData);
        } catch (error) {
            console.error("Failed to fetch curriculum content:", error);
            toast({ title: "Error loading content", description: "Could not load the curriculum details. Please try again.", variant: "destructive" });
        } finally {
            setIsLoadingContent(false);
        }
    }

    fetchFullCurriculum();
  }, [curriculumId, authLoading, userProfile, router, toast]);

  const currentTrackPlan = userProfile?.learningPlans?.[curriculumId];
  const currentActiveUnit = useMemo(() => {
      if (!currentTrackPlan) return null;
      return unitsWithLessons.find(u => u.id === currentTrackPlan.currentUnitId);
  }, [unitsWithLessons, currentTrackPlan]);

  const lessonProgress = userProfile?.lessonProgress || {};
  const unitProgress = userProfile?.unitProgress || {};
  const levelAssessmentProgress = userProfile?.levelAssessmentProgress || {};
  const trackProgress = userProfile?.trackProgress?.[curriculumId] || 0;
  const finalExamProgress = userProfile?.finalExamProgress?.[curriculumId];
  const finalExamPassed = finalExamProgress?.passed;


  const levels = useMemo(() => {
    const levelMap: Record<string, UnitWithLessons[]> = {};
    unitsWithLessons.forEach(unit => {
      const levelCode = unit.unitCode.split('.')[0] || 'unknown';
      if (!levelMap[levelCode]) {
        levelMap[levelCode] = [];
      }
      levelMap[levelCode].push(unit);
    });
    return Object.entries(levelMap).sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }));
  }, [unitsWithLessons]);

  if (authLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <MainSidebar />
      </Sidebar>
      <SidebarInset>
        <div className="flex flex-col h-svh">
          <Header />
          <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8">
            <header className="space-y-2">
              <div className="text-primary font-semibold">
                {curriculum?.title || <Skeleton className="h-6 w-48" />}
              </div>
              <h1 className="font-headline text-3xl md:text-4xl font-bold">
                Curriculum Overview
              </h1>
              <p className="text-muted-foreground">
                Explore all units and lessons available in this learning track.
              </p>
            </header>

            {isLoadingContent ? (
                <CurriculumSkeleton />
            ) : unitsWithLessons.length === 0 ? (
                <div className="text-center text-muted-foreground p-8 border rounded-lg bg-card">
                    <p className="font-semibold">This learning track is empty.</p>
                    <p className="text-sm mt-2">Please add units and lessons to this track in the Admin Panel.</p>
                </div>
            ) : (
                <div className="space-y-8">
                  {levels.map(([levelCode, levelUnits], index) => {
                    const assessmentProgress = levelAssessmentProgress[levelCode];
                    const assessmentPassed = assessmentProgress?.passed;
                    
                    const isPreviousLevelPassed = index === 0 || levelAssessmentProgress[levels[index-1][0]]?.passed;
                    const isAssessmentLocked = !isPreviousLevelPassed;

                    return (
                        <div key={levelCode}>
                            <h2 className="text-2xl font-bold font-headline mb-4">Level {levelCode}</h2>
                            <TooltipProvider>
                                <Accordion type="single" collapsible className="w-full space-y-4" defaultValue={currentActiveUnit?.id}>
                                    {levelUnits.map((unit) => {
                                        const totalLessons = unit.lessons.length;
                                        const completedLessons = unit.lessons.filter(l => lessonProgress[l.id]?.completed).length;
                                        const allLessonsInUnitCompleted = totalLessons > 0 && completedLessons === totalLessons;
                                        const isUnitPassed = unitProgress[unit.id]?.passedQuiz;
                                        const isLocked = currentActiveUnit ? unit.order > currentActiveUnit.order : true;
                                        const isActive = currentActiveUnit ? unit.id === currentActiveUnit.id : false;

                                        return (
                                            <AccordionItem 
                                              value={unit.id} 
                                              key={unit.id} 
                                              className={cn(
                                                "border rounded-lg px-4 bg-card transition-all",
                                                isActive && "border-primary/50 shadow-lg",
                                                isLocked && "bg-muted/50"
                                              )}
                                              disabled={isLocked}
                                            >
                                                <AccordionTrigger className={cn("hover:no-underline", isLocked && "cursor-not-allowed")}>
                                                    <div className="flex-1 text-left flex items-center gap-4">
                                                        {isLocked && (
                                                          <Tooltip>
                                                            <TooltipTrigger asChild>
                                                              <Lock className="text-muted-foreground" />
                                                            </TooltipTrigger>
                                                            <TooltipContent>
                                                              <p>Complete the previous unit to unlock.</p>
                                                            </TooltipContent>
                                                          </Tooltip>
                                                        )}
                                                        {isUnitPassed && !isLocked && <CheckCircle className="text-success" />}
                                                        <div>
                                                          <p className="text-lg font-semibold">{unit.unitCode}: {unit.title}</p>
                                                          <p className="text-sm text-muted-foreground">{unit.description}</p>
                                                          <p className="text-xs text-primary font-bold mt-2">
                                                              {completedLessons} / {totalLessons} lessons completed
                                                          </p>
                                                        </div>
                                                    </div>
                                                </AccordionTrigger>
                                                <AccordionContent>
                                                    <ul className="space-y-3 pt-2">
                                                        {unit.lessons.length > 0 ? unit.lessons.map((lesson) => {
                                                            const isCompleted = lessonProgress[lesson.id]?.completed;
                                                            return (
                                                                <li key={lesson.id}>
                                                                    <Link href={`/learn/${curriculumId}/${lesson.slug}?unitId=${unit.id}`} passHref>
                                                                        <div className="flex items-center gap-4 rounded-md border p-3 transition-all hover:bg-secondary cursor-pointer">
                                                                            {isCompleted ? <CheckCircle className="h-5 w-5 text-success" /> : <BookOpen className="h-5 w-5 text-primary" />}
                                                                            <div className="flex-1">
                                                                                <p className="font-medium">{lesson.title}</p>
                                                                                {isCompleted && <p className="text-xs text-muted-foreground">Score: {lessonProgress[lesson.id]?.quizScore}%</p>}
                                                                            </div>
                                                                        </div>
                                                                    </Link>
                                                                </li>
                                                            )
                                                        }) : (
                                                            <p className="text-muted-foreground text-center py-4">No lessons in this unit yet.</p>
                                                        )}
                                                        {unit.finalQuiz && unit.finalQuiz.length > 0 && (
                                                          <li className="pt-2">
                                                              <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <div className={cn(!allLessonsInUnitCompleted && "cursor-not-allowed")}>
                                                                        <Link 
                                                                            href={allLessonsInUnitCompleted ? `/learn/${curriculumId}/unit-quiz/${unit.id}` : '#'}
                                                                            aria-disabled={!allLessonsInUnitCompleted}
                                                                            className={cn(!allLessonsInUnitCompleted && "pointer-events-none")}
                                                                            passHref
                                                                        >
                                                                            <div className={cn(
                                                                                "flex items-center gap-4 rounded-md border-2 p-4 transition-all",
                                                                                allLessonsInUnitCompleted ? "border-primary/50 bg-primary/10 hover:bg-primary/20 cursor-pointer" : "border-muted bg-muted/50 text-muted-foreground",
                                                                                isUnitPassed && "border-success/50 bg-success/10"
                                                                            )}>
                                                                                {isUnitPassed ? <CheckCircle className="h-5 w-5 text-success" /> : <Award className={cn("h-5 w-5", allLessonsInUnitCompleted ? "text-primary" : "text-muted-foreground")} />}
                                                                                <div className="flex-1">
                                                                                    <p className="font-bold">{isUnitPassed ? 'Unit Quiz Passed' : 'Unit Final Quiz'}</p>
                                                                                    <p className="text-xs">Test your knowledge of all lessons in this unit.</p>
                                                                                </div>
                                                                                <ArrowRight className={cn("h-5 w-5", allLessonsInUnitCompleted ? "text-primary" : "text-muted-foreground")} />
                                                                            </div>
                                                                        </Link>
                                                                    </div>
                                                                </TooltipTrigger>
                                                                {!allLessonsInUnitCompleted && (
                                                                  <TooltipContent>
                                                                    <p>Complete all lessons in this unit to unlock the quiz.</p>
                                                                  </TooltipContent>
                                                                )}
                                                              </Tooltip>
                                                          </li>
                                                        )}
                                                    </ul>
                                                </AccordionContent>
                                            </AccordionItem>
                                        )
                                    })}
                                </Accordion>
                            </TooltipProvider>

                            <Card className={cn(
                                "mt-6 border-2 border-accent",
                                assessmentPassed && "border-success bg-success/5",
                                isAssessmentLocked && "border-muted bg-muted/50"
                            )}>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        {isAssessmentLocked ? <Lock className="text-muted-foreground"/> : (assessmentPassed ? <CheckCircle className="text-success" /> : <Award className="text-accent" />)}
                                        Level {levelCode} Assessment
                                    </CardTitle>
                                    <CardDescription>
                                        {assessmentPassed 
                                            ? `You passed this assessment with a score of ${assessmentProgress?.score}%!` 
                                            : isAssessmentLocked
                                                ? "Pass the previous level's assessment to unlock this."
                                                : "Prove your skills to unlock the next level."
                                        }
                                    </CardDescription>
                                </CardHeader>
                                {!assessmentPassed && !isAssessmentLocked && (
                                        <CardContent>
                                        <Button asChild>
                                            <Link href={`/learn/${curriculumId}/level-assessment/${levelCode}`}>
                                                Take Level Assessment <ArrowRight className="ml-2 h-4 w-4" />
                                            </Link>
                                        </Button>
                                    </CardContent>
                                )}
                            </Card>
                        </div>
                    );
                  })}
                  {trackProgress === 100 && curriculum?.finalExam && curriculum.finalExam.length > 0 && (
                      <Card className={cn(
                          "mt-6 border-2 border-amber-500",
                           finalExamPassed && "border-success bg-success/5"
                      )}>
                          <CardHeader>
                              <CardTitle className="flex items-center gap-2">
                                  {finalExamPassed ? <CheckCircle className="text-success"/> : <Trophy className="text-amber-500" />}
                                  Final Track Exam
                              </CardTitle>
                              <CardDescription>
                                  {finalExamPassed
                                      ? `Congratulations! You mastered this track with a score of ${finalExamProgress?.score}%.`
                                      : "You have completed all content. Pass this final exam to master the track!"
                                  }
                              </CardDescription>
                          </CardHeader>
                          {!finalExamPassed && (
                                <CardContent>
                                <Button asChild>
                                    <Link href={`/learn/${curriculumId}/final-exam`}>
                                        Take Final Exam <ArrowRight className="ml-2 h-4 w-4" />
                                    </Link>
                                </Button>
                            </CardContent>
                          )}
                      </Card>
                  )}
                </div>
            )}
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
