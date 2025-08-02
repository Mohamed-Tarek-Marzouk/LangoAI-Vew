/**
 * @fileOverview This component provides an interactive "Grammar Builder" game where players
 * reorder shuffled words to form a correct sentence from their lessons.
 */

'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronLeft, ChevronRight, CheckCircle, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { GrammarRule } from '@/lib/curriculum/types';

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

type GameSentence = {
    originalSentence: string;
    originalWords: string[];
    shuffledWords: string[];
}

/**
 * The main component for the Grammar Builder Game.
 * @param {{ rules: GrammarRule[] }} props - The properties for the component.
 * @returns {React.ReactElement} The interactive grammar game UI.
 */
export function GrammarBuilderGame({ rules }: { rules: GrammarRule[] }) {
  const [gameSentences, setGameSentences] = useState<GameSentence[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [orderedWords, setOrderedWords] = useState<string[]>([]);
  const [draggedItemIndex, setDraggedItemIndex] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const currentGame = useMemo(() => gameSentences[currentIndex], [gameSentences, currentIndex]);

  useEffect(() => {
    const processedSentences = rules.map(rule => {
        const originalWords = rule.example.trim().split(/\s+/);
        return {
            originalSentence: rule.example,
            originalWords: originalWords,
            shuffledWords: shuffleArray([...originalWords]),
        };
    });
    const initialShuffle = shuffleArray(processedSentences);
    setGameSentences(initialShuffle);
    setCurrentIndex(0);
  }, [rules]);

  useEffect(() => {
    if (currentGame) {
      setOrderedWords(currentGame.shuffledWords || []);
      setShowResult(false);
      setIsCorrect(false);
    }
  }, [currentGame]);
  
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    setDraggedItemIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetIndex: number) => {
    e.preventDefault();
    if (draggedItemIndex === null) return;

    const newWordOrder = [...orderedWords];
    const [draggedItem] = newWordOrder.splice(draggedItemIndex, 1);
    newWordOrder.splice(targetIndex, 0, draggedItem);
    
    setOrderedWords(newWordOrder);
    setDraggedItemIndex(null);
  };
  
  const handleSubmit = () => {
    const correctOrder = currentGame.originalWords || [];
    const userOrder = orderedWords;
    const isAnswerCorrect = JSON.stringify(correctOrder) === JSON.stringify(userOrder);
    
    setIsCorrect(isAnswerCorrect);
    setShowResult(true);
  };

  const handleNext = () => {
    if (currentIndex < gameSentences.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleReset = () => {
    if (currentGame) {
      setOrderedWords(currentGame.shuffledWords || []);
      setShowResult(false);
      setIsCorrect(false);
    }
  };

  if (gameSentences.length === 0 || !currentGame) {
    return <div className="text-muted-foreground">Loading game...</div>;
  }

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-lg mx-auto">
      <p className="text-lg font-semibold text-center mb-4">
        Unscramble the sentence by dragging the words into the correct order.
      </p>

      <Card className="w-full">
        <CardContent className="p-4 md:p-6 min-h-[120px] flex flex-wrap items-center justify-center gap-2 bg-muted/50 rounded-lg">
          {orderedWords.map((word, index) => (
            <div
              key={`${word}-${index}`}
              draggable={!showResult}
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, index)}
              className={cn(
                "px-4 py-2 rounded-md bg-background shadow-md border cursor-grab transition-all",
                showResult && "cursor-default",
                draggedItemIndex === index && "opacity-50 scale-105"
              )}
            >
              {word}
            </div>
          ))}
        </CardContent>
      </Card>

      {showResult && (
        <Card className={cn(
            "w-full p-4 text-center",
            isCorrect ? "bg-success/10 border-success" : "bg-destructive/10 border-destructive"
        )}>
           <div className="flex items-center justify-center gap-2 font-bold">
            {isCorrect ? <CheckCircle className="text-success"/> : <XCircle className="text-destructive"/>}
            <p>{isCorrect ? "Correct!" : "Not quite, try again!"}</p>
           </div>
           {!isCorrect && (
                <p className="text-sm text-muted-foreground mt-2">Correct sentence: "{currentGame.originalSentence}"</p>
           )}
        </Card>
      )}

      <div className="flex items-center justify-center gap-2 mt-4">
        <Button onClick={handleSubmit} disabled={showResult}>Check Answer</Button>
        <Button onClick={handleReset} variant="secondary">Reset</Button>
      </div>

      <div className="w-full border-t pt-4 mt-4 flex items-center justify-between">
        <Button
          variant="outline"
          size="icon"
          onClick={handlePrev}
          disabled={currentIndex === 0}
          aria-label="Previous Sentence"
        >
          <ChevronLeft />
        </Button>
        <p className="text-sm text-muted-foreground font-medium">
          {currentIndex + 1} / {gameSentences.length}
        </p>
        <Button
          variant="outline"
          size="icon"
          onClick={handleNext}
          disabled={currentIndex === gameSentences.length - 1}
          aria-label="Next Sentence"
        >
          <ChevronRight />
        </Button>
      </div>
    </div>
  );
}
