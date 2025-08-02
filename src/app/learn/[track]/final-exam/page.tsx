/**
 * @fileOverview This page hosts the Final Track Exam for a user.
 * It checks eligibility, fetches quiz data, and renders the quiz client.
 */
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/user-stats-context';
import { getCurriculum } from '@/lib/curriculum-service';
import type { QuizQuestion } from '@/lib/curriculum/types';
import { Loader2 } from 'lucide-react';
import { FinalExamClient } from '@/components/final-exam-client';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function FinalExamPage() {
    const { userProfile, loading: authLoading } = useAuth();
    const router = useRouter();
    const params = useParams();
    
    const curriculumId = Array.isArray(params.track) ? params.track[0] : params.track as string;

    const [isLoading, setIsLoading] = useState(true);
    const [quizData, setQuizData] = useState<{ questions: QuizQuestion[]; passPercentage: number } | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (authLoading || !userProfile) return;

        const fetchExam = async () => {
            setIsLoading(true);
            try {
                // Check if user is eligible by verifying 100% track progress.
                const trackProgress = userProfile.trackProgress?.[curriculumId] || 0;
                
                if (trackProgress < 100) {
                    setError("You must complete 100% of the curriculum before attempting the final exam.");
                    setIsLoading(false);
                    return;
                }

                const curriculum = await getCurriculum(curriculumId);
                if (!curriculum?.finalExam || curriculum.finalExam.length === 0) {
                    setError("The final exam for this track has not been created yet.");
                } else {
                    setQuizData({
                        questions: curriculum.finalExam,
                        passPercentage: curriculum.finalExamPassPercentage || 80,
                    });
                }
            } catch (e) {
                console.error("Failed to fetch final exam", e);
                setError("An error occurred while loading the exam.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchExam();

    }, [authLoading, userProfile, curriculumId, router]);


    if (isLoading || authLoading) {
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        );
    }
    
    if (error) {
        return (
            <div className="flex items-center justify-center h-screen text-center p-4">
                <div>
                    <h2 className="text-2xl font-bold">Could Not Load Exam</h2>
                    <p className="text-muted-foreground">{error}</p>
                    <Button asChild className="mt-4">
                        <Link href={`/learn/${curriculumId}`}>Back to Curriculum</Link>
                    </Button>
                </div>
            </div>
        );
    }

    if (!quizData) {
        return (
             <div className="flex items-center justify-center h-screen text-center p-4">
                <div>
                    <h2 className="text-2xl font-bold">Exam Not Found</h2>
                    <p className="text-muted-foreground">It seems this exam does not exist.</p>
                    <Button asChild className="mt-4">
                        <Link href={`/learn/${curriculumId}`}>Back to Curriculum</Link>
                    </Button>
                </div>
            </div>
        );
    }
    
    return (
        <FinalExamClient
            curriculumId={curriculumId}
            quiz={quizData.questions}
            passPercentage={quizData.passPercentage}
        />
    );
}
