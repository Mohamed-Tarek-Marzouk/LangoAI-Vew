/**
 * @fileOverview This component renders the interactive listening MCQ game.
 * The user hears a sentence and must select the correct Arabic translation.
 */
'use client';

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { ChevronLeft, ChevronRight, CheckCircle, XCircle, Volume2, Loader2 } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import type { Game } from '@/lib/curriculum/types';

const shuffleArray = <T,>(array: T[]): T[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
};

export function ListeningMcqGame({ games }: { games: Game[] }) {
    const [shuffledGames, setShuffledGames] = useState<Game[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [userAnswer, setUserAnswer] = useState<string | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);
    const audioRef = useRef<HTMLAudioElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);

    useEffect(() => {
        setShuffledGames(shuffleArray(games));
        setCurrentIndex(0);
    }, [games]);

    const currentGame = useMemo(() => shuffledGames[currentIndex], [shuffledGames, currentIndex]);

    const resetForCurrentGame = useCallback(() => {
        setUserAnswer(null);
        setIsAnswered(false);
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
            setIsPlaying(false);
        }
    }, []);

    useEffect(() => {
        resetForCurrentGame();
    }, [currentGame, resetForCurrentGame]);

    const handleCheckAnswer = () => {
        if (!userAnswer) return;
        setIsAnswered(true);
    };

    const playAudio = () => {
        if (audioRef.current) {
            audioRef.current.play().catch(e => console.error("Audio play error", e));
        }
    };
    
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        const handlePlay = () => setIsPlaying(true);
        const handlePause = () => setIsPlaying(false);
        const handleEnded = () => setIsPlaying(false);
        audio.addEventListener('play', handlePlay);
        audio.addEventListener('pause', handlePause);
        audio.addEventListener('ended', handleEnded);
        return () => {
            audio.removeEventListener('play', handlePlay);
            audio.removeEventListener('pause', handlePause);
            audio.removeEventListener('ended', handleEnded);
        };
    }, [currentGame]);
    
    const handleNext = () => {
        if (currentIndex < shuffledGames.length - 1) {
            setCurrentIndex(prev => prev + 1);
        }
    };
    
    const handlePrev = () => {
        if (currentIndex > 0) {
            setCurrentIndex(prev => prev - 1);
        }
    };

    if (!currentGame) {
        return <Loader2 className="h-8 w-8 animate-spin text-primary" />;
    }

    const isCorrect = userAnswer === currentGame.correctAnswer;

    return (
        <div className="flex flex-col items-center gap-4 w-full max-w-2xl mx-auto">
            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Listening Comprehension</CardTitle>
                    <CardDescription>Listen to the sentence and choose the correct translation.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="text-center">
                        <Button onClick={playAudio} size="lg" variant="outline" className="gap-2">
                           {isPlaying ? <Loader2 className="animate-spin" /> : <Volume2 />}
                           Play Audio
                        </Button>
                        {currentGame.audioUrl && <audio ref={audioRef} src={currentGame.audioUrl} preload="auto" />}
                    </div>
                    
                    <RadioGroup
                        onValueChange={setUserAnswer}
                        value={userAnswer || ''}
                        disabled={isAnswered}
                        className="space-y-2"
                    >
                        {currentGame.options?.map((option, index) => (
                            <Label
                                key={index}
                                htmlFor={`mcq-${currentIndex}-${index}`}
                                className={cn(
                                    "flex items-center gap-4 rounded-md border p-4 transition-colors cursor-pointer hover:bg-accent",
                                    isAnswered && option === currentGame.correctAnswer && "border-success bg-success/10",
                                    isAnswered && userAnswer === option && !isCorrect && "border-destructive bg-destructive/10"
                                )}
                            >
                                <RadioGroupItem value={option} id={`mcq-${currentIndex}-${index}`} />
                                <span className="flex-1 text-lg text-right" dir="rtl">{option}</span>
                            </Label>
                        ))}
                    </RadioGroup>

                    {isAnswered && (
                        <div className={cn("flex items-center gap-2 rounded-lg border p-4 text-center font-semibold", isCorrect ? "border-success bg-success/10 text-success" : "border-destructive bg-destructive/10 text-destructive")}>
                            {isCorrect ? <CheckCircle className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                            {isCorrect ? "Correct!" : `Not quite. The correct answer is highlighted above.`}
                        </div>
                    )}
                </CardContent>
                <CardFooter className="w-full pt-4 mt-4 border-t flex items-center justify-between">
                    <Button onClick={handleCheckAnswer} disabled={isAnswered || !userAnswer}>Check Answer</Button>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="icon" onClick={handlePrev} disabled={currentIndex === 0}><ChevronLeft /></Button>
                        <p className="text-sm text-muted-foreground font-medium">{currentIndex + 1} / {shuffledGames.length}</p>
                        <Button variant="outline" size="icon" onClick={handleNext} disabled={currentIndex === shuffledGames.length - 1}><ChevronRight /></Button>
                    </div>
                </CardFooter>
            </Card>
        </div>
    );
}
