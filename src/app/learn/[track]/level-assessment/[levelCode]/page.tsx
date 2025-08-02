/**
 * @fileOverview This page hosts the Level Assessment Quiz for a user.
 * It checks eligibility, fetches quiz data, and renders the quiz client.
 */

'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/user-stats-context';
import { getLevelAssessment } from '@/lib/curriculum-service';
import type { QuizQuestion } from '@/lib/curriculum/types';
import { Loader2 } from 'lucide-react';
import { LevelAssessmentClient } from '@/components/level-assessment-client';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function LevelAssessmentPage() {
    const { userProfile, loading: authLoading } = useAuth();
    const router = useRouter();
    const params = useParams();
    
    const curriculumId = Array.isArray(params.track) ? params.track[0] : params.track as string;
    const levelCode = Array.isArray(params.levelCode) ? params.levelCode[0] : params.levelCode as string;

    const [isLoading, setIsLoading] = useState(true);
    const [quizData, setQuizData] = useState<{ questions: QuizQuestion[]; passPercentage: number } | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (authLoading || !userProfile) return;

        const fetchAssessment = async () => {
            setIsLoading(true);
            try {
                const assessment = await getLevelAssessment(curriculumId, levelCode);
                if (!assessment) {
                    setError("This level assessment has not been created yet.");
                } else {
                    setQuizData({
                        questions: assessment.questions,
                        passPercentage: assessment.passPercentage,
                    });
                }
            } catch (e) {
                console.error("Failed to fetch level assessment", e);
                setError("An error occurred while loading the assessment.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchAssessment();

    }, [authLoading, userProfile, curriculumId, levelCode]);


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
                    <h2 className="text-2xl font-bold">Could Not Load Assessment</h2>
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
                    <h2 className="text-2xl font-bold">Assessment Not Found</h2>
                    <p className="text-muted-foreground">It seems this assessment does not exist.</p>
                    <Button asChild className="mt-4">
                        <Link href={`/learn/${curriculumId}`}>Back to Curriculum</Link>
                    </Button>
                </div>
            </div>
        );
    }
    
    return (
        <LevelAssessmentClient
            curriculumId={curriculumId}
            levelCode={levelCode}
            quiz={quizData.questions}
            passPercentage={quizData.passPercentage}
        />
    );
}
