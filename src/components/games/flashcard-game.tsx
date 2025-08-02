/**
 * @fileOverview This component provides an interactive flashcard game.
 * It features a flipping card animation and allows users to navigate through
 * a shuffled deck of terms from their lessons. It now includes text-to-speech.
 */

'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronLeft, ChevronRight, RefreshCw, Volume2, ImageOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { VocabularyItem } from '@/lib/curriculum/types';
import { useToast } from '@/hooks/use-toast';
import { useSpeechSynthesis } from '@/hooks/use-speech-synthesis';


const shuffleArray = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

export function FlashcardGame({ deck }: { deck: VocabularyItem[] }) {
  const { toast } = useToast();
  const { speak, cancel } = useSpeechSynthesis();

  const [shuffledDeck, setShuffledDeck] = useState<VocabularyItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    const newShuffledDeck = shuffleArray(deck);
    setShuffledDeck(newShuffledDeck);
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [deck]);

  useEffect(() => {
    if (shuffledDeck.length > 0 && shuffledDeck[currentIndex]) {
        // Auto-speak the word when the card appears
        speak({text: shuffledDeck[currentIndex].term});
    }
  }, [currentIndex, shuffledDeck, speak]);

  // Clean up speech synthesis on component unmount
  useEffect(() => {
      return () => {
          cancel();
      };
  }, [cancel]);


  const handleShuffle = useCallback(() => {
    setIsFlipped(false);
    setTimeout(() => {
        setShuffledDeck(shuffleArray(deck));
        setCurrentIndex(0);
    }, 350);
  }, [deck]);

  const handleNavigation = (direction: 'next' | 'prev') => {
    setIsFlipped(false);
    setTimeout(() => {
        setCurrentIndex(prev => {
            const nextIndex = direction === 'next' ? prev + 1 : prev - 1;
            
            if (direction === 'next' && prev === shuffledDeck.length - 1) {
                toast({
                    title: "All cards reviewed!",
                    description: "Great job! You can shuffle the deck to practice again.",
                });
            }

            return Math.max(0, Math.min(nextIndex, shuffledDeck.length - 1));
        });
    }, 350);
  };
  
  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent the card from flipping when the icon is clicked
    if (card) {
        speak({text: card.term});
    }
  };

  const card = shuffledDeck[currentIndex];

  if (!card) {
    return null;
  }

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-sm mx-auto">
      <div className="w-full h-80 [perspective:1000px]">
        <div
          className={cn(
            'relative w-full h-full cursor-pointer transition-transform duration-700 [transform-style:preserve-3d]',
            { '[transform:rotateY(180deg)]': isFlipped }
          )}
          onClick={() => setIsFlipped(!isFlipped)}
        >
          {/* Front of the card (Term) */}
          <div className="absolute w-full h-full [backface-visibility:hidden]">
            <Card className="flex flex-col items-center justify-center h-full text-center p-6 relative">
                <Button variant="ghost" size="icon" className="absolute top-2 right-2" onClick={handleSpeak}>
                    <Volume2 />
                </Button>
                <p className="text-3xl font-bold">{card.term}</p>
            </Card>
          </div>
          {/* Back of the card (Translation) */}
          <div className="absolute w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <Card className="flex flex-col items-center justify-center h-full text-center bg-secondary p-4 overflow-hidden">
                <p className="text-2xl font-semibold">{card.translation}</p>
            </Card>
          </div>
        </div>
      </div>

      <p className="text-sm text-muted-foreground font-medium">
        {currentIndex + 1} / {shuffledDeck.length}
      </p>

      <div className="flex items-center justify-center gap-4">
        <Button
          variant="outline"
          size="icon"
          onClick={() => handleNavigation('prev')}
          disabled={currentIndex === 0}
          aria-label="Previous Card"
        >
          <ChevronLeft />
        </Button>
        <Button variant="outline" onClick={handleShuffle}>
          <RefreshCw className="mr-2 h-4 w-4" /> Shuffle
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={() => handleNavigation('next')}
          disabled={currentIndex === shuffledDeck.length - 1}
          aria-label="Next Card"
        >
          <ChevronRight />
        </Button>
      </div>
    </div>
  );
}
