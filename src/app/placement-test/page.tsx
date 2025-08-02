/**
 * @fileOverview This component renders the Placement Test page.
 * It loads a static test from a JSON file, guides the user through the questions,
 * displays a summary of their results, and saves their scores to their profile upon completion.
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/user-stats-context';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Loader2, CheckCircle, XCircle, BarChart2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import allQuestionsData from '@/lib/placement-test-questions.json';

// Defines the structure for a single question within the flattened test array.
type QuestionWithSection = {
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
  section: 'grammar' | 'reading' | 'listening' | 'specialized';
  passage?: string; // Optional reading passage
  transcript?: string; // Optional listening transcript
};

// Defines the structure for the final scores object.
type FinalScores = {
  grammar: number;
  reading: number;
  listening: number;
  specialized: number;
  overall: number;
};

/**
 * The main component for the Placement Test page.
 */
export default function PlacementTestPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { userProfile, savePlacementTestResults } = useAuth();

  // State for the flattened list of all questions.
  const [allQuestions, setAllQuestions] = useState<QuestionWithSection[]>([]);
  // State to manage loading of the test questions.
  const [isLoading, setIsLoading] = useState(true);
  // State to manage submission process.
  const [isSubmitting, setIsSubmitting] = useState(false);
  // State for the current question index.
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  // State to store user's answers, mapping question index to selected option index.
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  
  // State for the post-test results view
  const [showResults, setShowResults] = useState(false);
  const [finalScores, setFinalScores] = useState<FinalScores | null>(null);

  /**
   * Effect to load and prepare the test questions from the static JSON file.
   * It runs once when the component mounts.
   */
  useEffect(() => {
    if (!userProfile?.profession) {
      toast({
        title: 'Profile Incomplete',
        description: 'Please complete your profile before taking the placement test.',
        variant: 'destructive',
      });
      router.push('/onboarding');
      return;
    }

    // Map the user's profession to the key used in the JSON file.
    const professionKey = {
        'Engineer': 'engineering',
        'Doctor': 'medicine',
        'Business': 'business',
        'Student': 'academic',
        'Freelancer': 'freelance',
    }[userProfile.profession] || 'academic';

    const specializedQuestions = allQuestionsData.specialized[professionKey as keyof typeof allQuestionsData.specialized] || allQuestionsData.specialized.academic;

    // Combine all questions from different sections into a single array for easy navigation.
    const combined: QuestionWithSection[] = [
      ...allQuestionsData.grammar.map((q) => ({ ...q, section: 'grammar' as const })),
      ...allQuestionsData.reading.questions.map((q) => ({
        ...q,
        section: 'reading' as const,
        passage: allQuestionsData.reading.passage,
      })),
      ...allQuestionsData.listening.questions.map((q) => ({
        ...q,
        section: 'listening' as const,
        transcript: allQuestionsData.listening.transcript,
      })),
      ...specializedQuestions.map((q) => ({ ...q, section: 'specialized' as const })),
    ];

    setAllQuestions(combined);
    setIsLoading(false);
  }, [userProfile?.profession, router, toast]);

  /**
   * Handles changes to the selected answer for the current question.
   */
  const handleAnswerChange = (value: string) => {
    setUserAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: parseInt(value, 10),
    }));
  };

  /**
   * Handles navigation to the next question.
   */
  const handleNextQuestion = () => {
    if (currentQuestionIndex < allQuestions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  /**
   * Handles the final submission of the test, saves results, and shows the summary view.
   */
  const handleSubmitTest = async () => {
    setIsSubmitting(true);
    let scores = { grammar: 0, reading: 0, listening: 0, specialized: 0 };

    allQuestions.forEach((q, index) => {
      if (userAnswers[index] === q.correctAnswerIndex) {
        scores[q.section]++;
      }
    });

    const totals = { grammar: 10, reading: 10, listening: 10, specialized: 10 };

    try {
      // The savePlacementTestResults function is in the context and already calculates percentages.
      const savedScores = await savePlacementTestResults(scores, totals);
      setFinalScores(savedScores);
      setShowResults(true);
    } catch (error) {
      console.error('Error saving placement test results:', error);
      toast({
        title: 'Submission Error',
        description: 'Could not save your test results. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // --- Render Logic ---

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-muted-foreground">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="font-semibold">Loading your placement test...</p>
        </div>
      </div>
    );
  }

  if (showResults && finalScores) {
    const sectionDisplay = {
        grammar: 'Grammar',
        reading: 'Reading',
        listening: 'Listening',
        specialized: 'Specialized'
    };
    const isWeak = (score: number) => score < 60;

    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <BarChart2 className="mx-auto h-12 w-12 text-primary" />
            <CardTitle className="font-headline text-2xl mt-4">Your Assessment Results</CardTitle>
            <CardDescription>Here is a breakdown of your performance.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-3">
              {Object.entries(finalScores).filter(([key]) => key !== 'overall').map(([key, score]) => (
                <li key={key} className="flex items-center justify-between rounded-lg border p-3">
                  <span className="font-semibold">{sectionDisplay[key as keyof typeof sectionDisplay]}:</span>
                  <div className="flex items-center gap-2 font-bold">
                    {isWeak(score) ? (
                        <XCircle className="h-5 w-5 text-destructive" />
                    ) : (
                        <CheckCircle className="h-5 w-5 text-success" />
                    )}
                    <span>{score}%</span>
                  </div>
                </li>
              ))}
            </ul>
            <Card className="bg-secondary p-4 text-center">
                <p className="font-semibold">
                    You have received starting coins to purchase your first learning track.
                </p>
                <p className="text-muted-foreground text-sm mt-1">
                    Your learning plan will be personalized based on your chosen track and these results.
                </p>
            </Card>
          </CardContent>
          <CardFooter className="flex-col gap-4">
            <p className="text-lg font-bold">Overall Score: {finalScores.overall}%</p>
            <Button size="lg" onClick={() => router.push('/shop')}>
              Go to Shop to Unlock Your First Track
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }
  
  const currentQuestion = allQuestions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / allQuestions.length) * 100;

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Placement Test</CardTitle>
          <CardDescription>Answer the following questions to the best of your ability.</CardDescription>
          <div className="space-y-2 pt-4">
            <Progress value={progress} className="h-2" />
            <p className="text-sm text-muted-foreground text-center">
              Question {currentQuestionIndex + 1} of {allQuestions.length}
            </p>
          </div>
        </CardHeader>
        <CardContent>
          {currentQuestion.passage && (
            <Card className="mb-6 bg-secondary">
              <CardHeader><CardTitle className="text-base">Reading Passage</CardTitle></CardHeader>
              <CardContent><p className="text-muted-foreground">{currentQuestion.passage}</p></CardContent>
            </Card>
          )}

          {currentQuestion.transcript && (
            <Card className="mb-6 bg-secondary">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">Listening Section</CardTitle>
                <CardDescription>Read the transcript, then answer the question below.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground italic">"{currentQuestion.transcript}"</p>
              </CardContent>
            </Card>
          )}

          <div className="space-y-4">
            <p className="font-semibold text-lg">{currentQuestion.questionText}</p>
            <RadioGroup
              onValueChange={handleAnswerChange}
              value={userAnswers[currentQuestionIndex]?.toString()}
              className="space-y-2"
            >
              {currentQuestion.options.map((option, oIndex) => (
                <Label
                  key={oIndex}
                  htmlFor={`q${currentQuestionIndex}o${oIndex}`}
                  className={cn(
                    "flex items-center space-x-3 rounded-md border p-3 transition-colors cursor-pointer hover:bg-accent",
                    userAnswers[currentQuestionIndex] === oIndex && 'border-primary bg-primary/10'
                  )}
                >
                  <RadioGroupItem value={oIndex.toString()} id={`q${currentQuestionIndex}o${oIndex}`} />
                  <span>{option}</span>
                </Label>
              ))}
            </RadioGroup>
          </div>
        </CardContent>
        <CardFooter className="justify-end">
          {currentQuestionIndex < allQuestions.length - 1 ? (
            <Button onClick={handleNextQuestion} disabled={userAnswers[currentQuestionIndex] === undefined}>
              Next Question
            </Button>
          ) : (
            <Button onClick={handleSubmitTest} disabled={isSubmitting || userAnswers[currentQuestionIndex] === undefined}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Finish Test
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
