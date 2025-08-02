/**
 * @fileOverview This component renders the detailed lesson page.
 * It fetches the lesson content from Firestore and displays it
 * in a structured, interactive format with a PDF download option.
 */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/context/user-stats-context';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

// Components
import { MainSidebar } from '@/components/layout/main-sidebar';
import { Header } from '@/components/layout/header';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { LessonQuiz } from '@/components/lesson-quiz';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Icons
import {
  ArrowLeft, ArrowRight, Loader2, BookOpen, GraduationCap, PenTool, Star,
  MessageSquare, Volume2, Award, Download, FileText, Play, Pause, Music
} from 'lucide-react';
import Link from 'next/link';

// Libs & Hooks
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { getLessonBySlug, getLessonsForUnit, getUnit } from '@/lib/curriculum-service';
import type { Lesson, Unit } from '@/lib/curriculum/types';
import { useSpeechSynthesis } from '@/hooks/use-speech-synthesis';


/**
 * The main component for displaying a single lesson.
 */
export default function LessonPage() {
  const { userProfile, loading: authLoading, saveLessonFeedback } = useAuth();
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  const { speak, pause, resume, speaking, paused, utterance } = useSpeechSynthesis();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [unit, setUnit] = useState<Unit | null>(null);
  const [allLessonsInUnit, setAllLessonsInUnit] = useState<Lesson[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [feedbackRating, setFeedbackRating] = useState(0);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const pdfRef = useRef<HTMLDivElement>(null);

  // State to track which audio is currently active
  const [activeAudio, setActiveAudio] = useState<string | null>(null);


  const curriculumId = Array.isArray(params.track) ? params.track[0] : params.track as string;
  const lessonSlug = Array.isArray(params.lessonSlug) ? params.lessonSlug[0] : params.lessonSlug as string;
  const unitId = searchParams.get('unitId');

  useEffect(() => {
    if (authLoading || !userProfile) return;
    if (!curriculumId || !unitId || !lessonSlug) {
      setIsLoading(false);
      return;
    };
    
    setIsLoading(true);

    const fetchData = async () => {
      try {
        const [lessonData, unitLessons, unitData] = await Promise.all([
          getLessonBySlug(curriculumId, unitId, lessonSlug),
          getLessonsForUnit(curriculumId, unitId),
          getUnit(curriculumId, unitId),
        ]);

        if (!lessonData) {
          toast({ title: 'Lesson not found', description: 'Please check the URL and try again.', variant: 'destructive' });
          router.push(`/learn/${curriculumId}`);
          return;
        }

        setLesson(lessonData);
        setAllLessonsInUnit(unitLessons);
        setUnit(unitData);
      } catch (err) {
        console.error("Error fetching lesson data:", err);
        toast({ title: 'Could not load lesson.', variant: 'destructive' });
        router.push(`/learn/${curriculumId}`);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
    
    // Cleanup function to stop any TTS when navigating away
    return () => {
        if (typeof window !== 'undefined' && window.speechSynthesis) {
            window.speechSynthesis.cancel();
        }
    }

  }, [curriculumId, unitId, lessonSlug, toast, router, authLoading, userProfile]);

  const handleFeedbackSubmit = async () => {
    if (feedbackRating === 0) {
      toast({ title: 'Please select a rating.', variant: 'destructive' });
      return;
    }
    if (!lesson) return;
    setIsSubmittingFeedback(true);
    try {
      await saveLessonFeedback(lesson.id, feedbackRating, feedbackComment);
    } catch(error) {
       console.error("Error submitting feedback", error)
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  const handleDownloadPdf = useCallback(async () => {
    if (!pdfRef.current || !lesson) return;
    setIsDownloading(true);
    try {
        const canvas = await html2canvas(pdfRef.current, { scale: 2 });
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        
        const safeUserName = lesson.title ? lesson.title.replace(/\s/g, '_') : 'Lesson';
        pdf.save(`${safeUserName}.pdf`);
    } catch (error) {
        console.error("Failed to generate PDF:", error);
        toast({ title: "PDF Generation Failed", variant: "destructive" });
    } finally {
        setIsDownloading(false);
    }
  }, [lesson, toast]);

  const handlePlayPause = (id: string, text: string) => {
    if (speaking && activeAudio === id && !paused) {
      pause();
    } else if (speaking && activeAudio === id && paused) {
      resume();
    } else {
      speak({ text });
      setActiveAudio(id);
    }
  };


  const lessonIndex = allLessonsInUnit.findIndex((l) => l.slug === lessonSlug);
  const prevLesson = lessonIndex > 0 ? allLessonsInUnit[lessonIndex - 1] : null;
  const nextLesson = lessonIndex < allLessonsInUnit.length - 1 ? allLessonsInUnit[lessonIndex + 1] : null;
  const isLastLesson = lessonIndex === allLessonsInUnit.length - 1;
  
  const isLessonCompleted = userProfile?.lessonProgress?.[lesson?.id ?? '']?.completed ?? false;
  const hasSubmittedFeedback = !!userProfile?.lessonProgress?.[lesson?.id ?? '']?.feedback;
    
  if (authLoading || isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!lesson || !unitId) {
    return (
      <div className="flex items-center justify-center h-screen text-center p-4">
        <div>
          <h2 className="text-2xl font-bold">Lesson Not Found</h2>
          <p className="text-muted-foreground">It seems the lesson you are looking for does not exist or the unit ID is missing from the URL.</p>
          <Button asChild className="mt-4">
            <Link href={`/learn/${curriculumId}`}>Back to Curriculum</Link>
          </Button>
        </div>
      </div>
    );
  }
  
  return (
    <SidebarProvider>
      <Sidebar><MainSidebar /></Sidebar>
      <SidebarInset>
        <div className="flex flex-col h-svh">
          <Header />
          <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8">
            <div className="max-w-4xl mx-auto">
              <div className="flex justify-between items-center">
                <Button variant="outline" asChild>
                    <Link href={`/learn/${curriculumId}`}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Curriculum
                    </Link>
                </Button>
                 <Button variant="outline" onClick={handleDownloadPdf} disabled={isDownloading}>
                    {isDownloading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Download className="mr-2 h-4 w-4" />}
                    Download PDF
                </Button>
              </div>

              <header className="my-6 space-y-2">
                <p className="text-primary font-semibold">Unit: {unit?.unitCode}</p>
                <h1 className="font-headline text-3xl md:text-4xl font-bold">{lesson.title}</h1>
              </header>

              <Tabs defaultValue="learn" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="learn"><BookOpen className="mr-2" /> Learn</TabsTrigger>
                  <TabsTrigger value="quiz" disabled={isLessonCompleted}><GraduationCap className="mr-2" /> Take Quiz</TabsTrigger>
                </TabsList>
                
                <TabsContent value="learn" className="mt-6">
                    <div ref={pdfRef} className="space-y-6">
                        {/* Section 1: Main Content */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center justify-between">
                                    <span className="flex items-center gap-2"><FileText />Lesson Content</span>
                                    <Button onClick={() => handlePlayPause('mainContent', lesson.mainContent)} variant="ghost" size="icon">
                                        {speaking && !paused && activeAudio === 'mainContent' ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                                        <span className="sr-only">Listen to lesson content</span>
                                    </Button>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {lesson.audioEmbedCode && (
                                    <div className="mb-4">
                                        <h4 className="font-semibold mb-2 flex items-center gap-2"><Music /> Custom Audio Recording</h4>
                                        <div dangerouslySetInnerHTML={{ __html: lesson.audioEmbedCode }} />
                                    </div>
                                )}
                                <p className="whitespace-pre-wrap">{lesson.mainContent}</p>
                            </CardContent>
                        </Card>

                        {/* Section 2: Vocabulary */}
                        {lesson.vocabulary && lesson.vocabulary.length > 0 && (
                            <Card>
                                <CardHeader><CardTitle>New Words / Terminology</CardTitle></CardHeader>
                                <CardContent>
                                    <Accordion type="single" collapsible className="w-full">
                                        {lesson.vocabulary.map((item, index) => (
                                            <AccordionItem value={`item-${index}`} key={index}>
                                                <div className="flex items-center justify-between w-full">
                                                    <AccordionTrigger className="flex-1 py-4 pr-4">
                                                        {item.term}
                                                    </AccordionTrigger>
                                                    <Button 
                                                        onClick={() => handlePlayPause(`vocab-${index}`, item.term)}
                                                        variant="ghost" 
                                                        size="icon"
                                                        className="mr-2"
                                                    >
                                                         {speaking && !paused && activeAudio === `vocab-${index}` ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                                                        <span className="sr-only">Listen to term</span>
                                                    </Button>
                                                </div>
                                                <AccordionContent>
                                                    <p className="text-right" dir="rtl">{item.translation}</p>
                                                </AccordionContent>
                                            </AccordionItem>
                                        ))}
                                    </Accordion>
                                </CardContent>
                            </Card>
                        )}

                        {/* Section 3: Grammar Focus */}
                        {lesson.grammar && lesson.grammar.length > 0 && (
                            <Card>
                                <CardHeader><CardTitle className="flex items-center gap-2"><PenTool />Grammar Focus</CardTitle></CardHeader>
                                <CardContent className="space-y-4">
                                    {lesson.grammar.map((g, i) => (
                                    <div key={i} className="p-3 border rounded-md">
                                        <h4 className="font-bold text-lg mb-2">{g.rule}</h4>
                                        <blockquote className="border-l-4 border-primary pl-4 italic">"{g.example}"</blockquote>
                                    </div>
                                    ))}
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </TabsContent>
                
                <TabsContent value="quiz" className="mt-6">
                  <LessonQuiz lessonId={lesson.id} />
                </TabsContent>
              </Tabs>

              {isLessonCompleted && !hasSubmittedFeedback && (
                <Card className="mt-6">
                  <CardHeader>
                    <CardTitle className="font-headline flex items-center gap-2"><MessageSquare /> How was this lesson?</CardTitle>
                    <CardDescription>Your feedback helps us improve the learning experience.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button key={star} onClick={() => setFeedbackRating(star)} className="focus:outline-none">
                          <Star className={cn('h-8 w-8 transition-colors', star <= feedbackRating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground/50 hover:text-muted-foreground')}/>
                        </button>
                      ))}
                    </div>
                    <Textarea placeholder="Optional: Add a comment..." value={feedbackComment} onChange={(e) => setFeedbackComment(e.target.value)}/>
                  </CardContent>
                  <CardFooter>
                    <Button onClick={handleFeedbackSubmit} disabled={isSubmittingFeedback}>
                        {isSubmittingFeedback && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                        Submit Feedback
                    </Button>
                  </CardFooter>
                </Card>
              )}
              
              {isLessonCompleted && hasSubmittedFeedback && (
                <Card className='mt-6 bg-success/10 border-success'>
                    <CardHeader>
                        <CardTitle>Quiz Completed & Feedback Submitted!</CardTitle>
                        <CardDescription>You scored {userProfile?.lessonProgress?.[lesson.id]?.quizScore}% on this quiz. Thank you for your feedback!</CardDescription>
                    </CardHeader>
                </Card>
              )}

              <div className="mt-8 flex justify-between">
                {prevLesson ? (
                  <Button asChild variant="outline">
                    <Link href={`/learn/${curriculumId}/${prevLesson.slug}?unitId=${unitId}`}><ArrowLeft className="mr-2" /> Previous Lesson</Link>
                  </Button>
                ) : <div />}
                {isLessonCompleted && nextLesson && (
                  <Button asChild>
                    <Link href={`/learn/${curriculumId}/${nextLesson.slug}?unitId=${unitId}`}>Next Lesson <ArrowRight className="ml-2" /></Link>
                  </Button>
                )}
                {isLessonCompleted && isLastLesson && !nextLesson && unit?.finalQuiz && unit.finalQuiz.length > 0 && (
                  <Button asChild>
                    <Link href={`/learn/${curriculumId}/unit-quiz/${unitId}`}>Go to Unit Quiz <Award className="ml-2" /></Link>
                  </Button>
                )}
              </div>
            </div>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
