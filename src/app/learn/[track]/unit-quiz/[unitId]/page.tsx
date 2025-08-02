/**
 * @fileOverview This page hosts the Final Unit Quiz for a user.
 * It checks eligibility, fetches quiz data, and renders the quiz client.
 */
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/user-stats-context';
import { getUnit } from '@/lib/curriculum-service';
import type { QuizQuestion } from '@/lib/curriculum/types';
import { Loader2 } from 'lucide-react';
import { UnitQuizClient } from '@/components/unit-quiz-client';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function UnitQuizPage() {
    const { userProfile, loading: authLoading } = useAuth();
    const router = useRouter();
    const params = useParams();
    
    const curriculumId = Array.isArray(params.track) ? params.track[0] : params.track as string;
    const unitId = Array.isArray(params.unitId) ? params.unitId[0] : params.unitId as string;

    const [isLoading, setIsLoading] = useState(true);
    const [quizData, setQuizData] = useState<{ questions: QuizQuestion[]; passPercentage: number; title: string } | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (authLoading || !userProfile) return;

        const fetchQuiz = async () => {
            setIsLoading(true);
            try {
                const unit = await getUnit(curriculumId, unitId);
                if (!unit?.finalQuiz || unit.finalQuiz.length === 0) {
                    setError("The final quiz for this unit has not been created yet.");
                } else {
                    setQuizData({
                        questions: unit.finalQuiz,
                        passPercentage: unit.passPercentage || 80,
                        title: unit.title
                    });
                }
            } catch (e) {
                console.error("Failed to fetch unit quiz", e);
                setError("An error occurred while loading the quiz.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchQuiz();

    }, [authLoading, userProfile, curriculumId, unitId]);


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
                    <h2 className="text-2xl font-bold">Could Not Load Quiz</h2>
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
                    <h2 className="text-2xl font-bold">Quiz Not Found</h2>
                    <p className="text-muted-foreground">It seems this quiz does not exist.</p>
                    <Button asChild className="mt-4">
                        <Link href={`/learn/${curriculumId}`}>Back to Curriculum</Link>
                    </Button>
                </div>
            </div>
        );
    }
    
    return (
        <UnitQuizClient
            unitId={unitId}
            unitTitle={quizData.title}
            quiz={quizData.questions}
            passPercentage={quizData.passPercentage}
            curriculumId={curriculumId}
        />
    );
}
