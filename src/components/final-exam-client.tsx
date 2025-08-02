/**
 * @fileOverview This component renders an interactive final track exam.
 */
'use client';

import { useState } from 'react';
import { useAuth } from '@/context/user-stats-context';
import { useRouter } from 'next/navigation';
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
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import Link from 'next/link';
import { CertificateVerificationForm } from './certificate-verification-form';

type FinalExamClientProps = {
  quiz: QuizQuestion[];
  passPercentage: number;
  curriculumId: string;
};

export function FinalExamClient({ quiz, passPercentage, curriculumId }: FinalExamClientProps) {
  const { userProfile, markFinalExamAttempt } = useAuth();
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [quizResult, setQuizResult] = useState<{ score: number; total: number; passed: boolean } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const currentProgress = userProfile?.finalExamProgress?.[curriculumId];
  const isAlreadyPassed = currentProgress?.passed;
  const retakesAvailable = userProfile?.finalExamRetakesAvailable || 0;
  const canAttempt = !isAlreadyPassed && (currentProgress?.attempts || 0) < 1;
  const canRetry = !isAlreadyPassed && !canAttempt && retakesAvailable > 0;

  const handleAnswerChange = (questionIndex: number, selectedOption: string) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questionIndex]: parseInt(selectedOption, 10),
    }));
  };

  const handleSubmitQuiz = async () => {
    setIsSubmitting(true);
    let correctAnswers = 0;
    quiz.forEach((q, index) => {
      if (userAnswers[index] === q.correctAnswerIndex) {
        correctAnswers++;
      }
    });

    const scorePercentage = Math.round((correctAnswers / quiz.length) * 100);
    
    try {
      const { passed } = await markFinalExamAttempt(curriculumId, scorePercentage, passPercentage);
      setQuizResult({ score: correctAnswers, total: quiz.length, passed });
    } catch (error) {
        console.error("Failed to mark final exam as complete", error);
    } finally {
        setIsSubmitting(false);
    }
  };

  const showVerificationForm = quizResult?.passed && !userProfile?.isVerifiedForCertificate;

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-3xl">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Final Track Exam</CardTitle>
          {isAlreadyPassed ? (
              <Alert variant="default" className="border-success bg-success/10 mt-4">
                  <CheckCircle2 className="h-4 w-4 !text-success" />
                  <AlertTitle>Congratulations!</AlertTitle>
                  <AlertDescription>
                    You have mastered this track. You can view your certificate on your profile page.
                  </AlertDescription>
              </Alert>
          ) : quizResult && !showVerificationForm ? (
            <CardDescription className="!mt-4 text-lg font-semibold">
              Result: You scored {quizResult.score} out of {quizResult.total} ({Math.round((quizResult.score/quizResult.total)*100)}%)
            </CardDescription>
          ) : (
             <CardDescription>
              Pass this final exam to master the track. You have { (canRetry ? retakesAvailable : 0) + (canAttempt ? 1 : 0) } attempt(s) remaining.
            </CardDescription>
          )}
        </CardHeader>
        <CardContent>
          {showVerificationForm ? (
            <CertificateVerificationForm curriculumId={curriculumId} />
          ) : (
            <div className="space-y-6">
              {quiz.map((q, qIndex) => (
                <div key={qIndex} className="space-y-3">
                  <p className="font-semibold">
                    {qIndex + 1}. {q.questionText}
                  </p>
                  <RadioGroup
                    onValueChange={(value) => handleAnswerChange(qIndex, value)}
                    value={userAnswers[qIndex]?.toString()}
                    disabled={!!quizResult || isAlreadyPassed}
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
                            (!quizResult && !isAlreadyPassed) && 'cursor-pointer',
                            quizResult && isCorrect && 'border-success bg-success/10',
                            quizResult && isSelectedByUser && !isCorrect && 'border-destructive bg-destructive/10'
                          )}
                        >
                          <RadioGroupItem value={oIndex.toString()} id={`lesson-q${qIndex}o${oIndex}`} />
                          <Label
                            htmlFor={`lesson-q${qIndex}o${oIndex}`}
                            className={cn("flex-1", (!quizResult && !isAlreadyPassed) && 'cursor-pointer')}
                          >
                            {option}
                          </Label>
                          {quizResult && isCorrect && <CheckCircle2 className="h-5 w-5 text-success" />}
                          {quizResult && isSelectedByUser && !isCorrect && <XCircle className="h-5 w-5 text-destructive" />}
                        </div>
                      );
                    })}
                  </RadioGroup>
                </div>
              ))}
            </div>
          )}
        </CardContent>
        {!showVerificationForm && (
            <CardFooter className="flex-col items-start gap-4">
            {!quizResult && !isAlreadyPassed && (canAttempt || canRetry) && (
                <Button
                onClick={handleSubmitQuiz}
                disabled={isSubmitting || (Object.keys(userAnswers).length !== quiz.length)}
                >
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {canAttempt ? 'Submit Final Exam' : `Retry Exam (${retakesAvailable} left)`}
                </Button>
            )}
            {quizResult && !quizResult.passed && !canRetry && (
                <div className="space-y-2">
                    <p className="text-sm text-destructive">You have no more retries for this exam.</p>
                    <Button asChild>
                        <Link href="/shop">Go to Shop to Buy a Retry</Link>
                    </Button>
                </div>
            )}
            {(quizResult?.passed || isAlreadyPassed) && (
                <Button onClick={() => router.push(`/learn/${curriculumId}`)}>
                    Back to Curriculum
                </Button>
            )}
            </CardFooter>
        )}
      </Card>
    </div>
  );
}
