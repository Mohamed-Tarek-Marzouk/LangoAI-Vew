/**
 * @fileOverview This component renders the interactive spelling challenge game.
 * The user is shown an Arabic word and must type the correct English translation.
 */

'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { ChevronLeft, ChevronRight, CheckCircle, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SpellingChallenge } from '@/lib/curriculum/types';
import { Input } from '../ui/input';

/**
 * A utility function to shuffle an array in place.
 * @param {T[]} array - The array to be shuffled.
 * @returns {T[]} A new array with the elements shuffled.
 */
const shuffleArray = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

/**
 * The main component for the Spelling Challenge game.
 * @param {{ challenges: SpellingChallenge[] }} props - The properties for the component.
 * @returns {React.ReactElement} The interactive spelling game UI.
 */
export function SpellingChallengeGame({ challenges }: { challenges: SpellingChallenge[] }) {
  const [shuffledChallenges, setShuffledChallenges] = useState<SpellingChallenge[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [result, setResult] = useState<'correct' | 'incorrect' | 'unanswered'>('unanswered');
  
  useEffect(() => {
    setShuffledChallenges(shuffleArray(challenges));
    setCurrentIndex(0);
  }, [challenges]);
  
  const currentChallenge = useMemo(() => shuffledChallenges[currentIndex], [shuffledChallenges, currentIndex]);

  const resetForCurrentChallenge = useCallback(() => {
    setUserAnswer('');
    setResult('unanswered');
  }, []);

  useEffect(() => {
    resetForCurrentChallenge();
  }, [currentChallenge, resetForCurrentChallenge]);

  const handleCheckAnswer = () => {
    if (!currentChallenge) return;
    if (userAnswer.trim().toLowerCase() === currentChallenge.term.toLowerCase()) {
        setResult('correct');
    } else {
        setResult('incorrect');
    }
  };

  const handleNext = () => {
    if (currentIndex < shuffledChallenges.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev + 1);
    }
  };
  
  if (shuffledChallenges.length === 0 || !currentChallenge) {
    return <div className="text-muted-foreground">Loading game...</div>;
  }
  
  const isAnswered = result !== 'unanswered';

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-lg mx-auto">
      <Card className="w-full">
        <CardHeader>
            <CardTitle>Spelling Challenge</CardTitle>
            <CardDescription>Type the English word for the given translation.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="text-center p-8 bg-secondary rounded-lg">
                <p className="text-3xl font-bold font-headline">{currentChallenge.translation}</p>
                <p className="text-sm text-muted-foreground">(Arabic)</p>
            </div>
            
            <div className="flex gap-2">
                <Input 
                    placeholder="Type the English word..."
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    disabled={isAnswered}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !isAnswered) {
                        handleCheckAnswer();
                      }
                    }}
                />
                <Button onClick={handleCheckAnswer} disabled={isAnswered || !userAnswer}>Check</Button>
            </div>

            {isAnswered && (
                 <div
                    className={cn(
                        'flex items-center gap-2 rounded-lg border p-4 text-center font-semibold',
                        result === 'correct' ? 'border-success bg-success/10 text-success' : 'border-destructive bg-destructive/10 text-destructive'
                    )}
                    >
                    {result === 'correct' ? (
                        <>
                            <CheckCircle className="h-5 w-5" /> Correct! The word is "{currentChallenge.term}".
                        </>
                    ) : (
                        <>
                            <XCircle className="h-5 w-5" /> Not quite. The correct answer is "{currentChallenge.term}".
                        </>
                    )}
                 </div>
            )}
        </CardContent>
        <CardFooter className="w-full pt-4 mt-4 border-t flex items-center justify-between">
            <Button
              variant="outline"
              size="icon"
              onClick={handlePrev}
              disabled={currentIndex === 0}
              aria-label="Previous Word"
            >
              <ChevronLeft />
            </Button>
            <p className="text-sm text-muted-foreground font-medium">
              {currentIndex + 1} / {shuffledChallenges.length}
            </p>
            <Button
              variant="outline"
              size="icon"
              onClick={handleNext}
              disabled={currentIndex === shuffledChallenges.length - 1}
              aria-label="Next Word"
            >
              <ChevronRight />
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
