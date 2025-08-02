/**
 * @fileOverview This component renders an interactive quiz for a specific lesson.
 * It handles user answers, calculates scores, and calls the context function
 * to mark the lesson as complete upon submission.
 */

'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/user-stats-context';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { type QuizQuestion } from '@/lib/curriculum/types';
import { getLessonById } from '@/lib/curriculum-service';
import { useParams, useSearchParams } from 'next/navigation';

/**
 * Defines the props for the LessonQuiz component.
 */
type LessonQuizProps = {
  lessonId: string;
};

/**
 * A component that renders an interactive quiz for a lesson.
 * @param {LessonQuizProps} props - The properties for the component.
 * @returns {React.ReactElement} The interactive quiz UI.
 */
export function LessonQuiz({ lessonId }: LessonQuizProps) {
  const { userProfile, markLessonAsComplete } = useAuth();
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [quiz, setQuiz] = useState<QuizQuestion[] | null>(null);
  const [quizResult, setQuizResult] = useState<{
    score: number;
    total: number;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const params = useParams();
  const searchParams = useSearchParams();

  const curriculumId = Array.isArray(params.track) ? params.track[0] : params.track as string;
  const unitId = searchParams.get('unitId');

  useEffect(() => {
    if (!curriculumId || !unitId || !lessonId) return;
    
    getLessonById(curriculumId, unitId, lessonId).then(lesson => {
      if (lesson) {
        setQuiz(lesson.quiz);
      }
    });
  }, [curriculumId, unitId, lessonId]);


  const isAlreadyCompleted = userProfile?.lessonProgress?.[lessonId]?.completed;

  const handleAnswerChange = (questionIndex: number, selectedOption: string) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questionIndex]: parseInt(selectedOption, 10),
    }));
  };

  const handleSubmitQuiz = async () => {
    if (!quiz || !curriculumId) return;
    setIsSubmitting(true);
    let score = 0;
    quiz.forEach((q, index) => {
      if (userAnswers[index] === q.correctAnswerIndex) {
        score++;
      }
    });

    const scorePercentage = Math.round((score / quiz.length) * 100);
    setQuizResult({ score, total: quiz.length });
    
    try {
        await markLessonAsComplete(curriculumId, lessonId, scorePercentage);
    } catch (error) {
        // Errors are toasted in the context
        console.error("Failed to mark lesson as complete", error);
    } finally {
        setIsSubmitting(false);
    }
  };
  
  if (!quiz) {
    return (
       <Card>
        <CardContent className="flex items-center justify-center h-48">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </CardContent>
       </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Lesson Quiz</CardTitle>
        {isAlreadyCompleted ? (
            <CardDescription className="!mt-4 text-lg font-semibold text-success">
                You have already passed this quiz with a score of {userProfile?.lessonProgress?.[lessonId]?.quizScore}%.
            </CardDescription>
        ) : quizResult ? (
          <CardDescription className="!mt-4 text-lg font-semibold">
            Result: You scored {quizResult.score} out of {quizResult.total}!
          </CardDescription>
        ) : (
          <CardDescription>
            Pass this quiz to complete the lesson. You only get one attempt.
          </CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {quiz.map((q, qIndex) => (
            <div key={qIndex} className="space-y-3">
              <p className="font-semibold">
                {qIndex + 1}. {q.questionText}
              </p>
              <RadioGroup
                onValueChange={(value) => handleAnswerChange(qIndex, value)}
                value={userAnswers[qIndex]?.toString()}
                disabled={!!quizResult || isAlreadyCompleted}
                className="space-y-2"
              >
                {q.options.map((option, oIndex) => {
                  const isCorrect = q.correctAnswerIndex === oIndex;
                  const isSelectedByUser = userAnswers[qIndex] === oIndex;
                  return (
                    <div
                      key={oIndex}
                      className={cn(
                        'flex items-center space-x-3 rounded-md border p-3 transition-colors',
                         (!!quizResult || isAlreadyCompleted) ? '' : 'cursor-pointer',
                        quizResult &&
                          isCorrect &&
                          'border-success bg-success/10',
                        quizResult &&
                          isSelectedByUser &&
                          !isCorrect &&
                          'border-destructive bg-destructive/10'
                      )}
                    >
                      <RadioGroupItem
                        value={oIndex.toString()}
                        id={`lesson-q${qIndex}o${oIndex}`}
                      />
                      <Label
                        htmlFor={`lesson-q${qIndex}o${oIndex}`}
                        className={cn("flex-1", (!!quizResult || isAlreadyCompleted) ? '' : 'cursor-pointer')}
                      >
                        {option}
                      </Label>
                      {quizResult && isCorrect && (
                        <CheckCircle2 className="h-5 w-5 text-success" />
                      )}
                      {quizResult && isSelectedByUser && !isCorrect && (
                        <XCircle className="h-5 w-5 text-destructive" />
                      )}
                    </div>
                  );
                })}
              </RadioGroup>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter>
        {!quizResult && !isAlreadyCompleted && (
          <Button
            onClick={handleSubmitQuiz}
            disabled={
              Object.keys(userAnswers).length !== quiz.length || isSubmitting
            }
          >
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Submit Quiz
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
