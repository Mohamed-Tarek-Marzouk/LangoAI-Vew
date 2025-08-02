/**
 * @fileOverview A reusable hook for text-to-speech functionality using the browser's API.
 */
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

type SpeechSynthesisOptions = {
    onEnd?: () => void;
};

/**
 * A custom React hook that provides a `speak` function to read text aloud
 * using the browser's SpeechSynthesis API.
 */
export const useSpeechSynthesis = () => {
    const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
    const [speaking, setSpeaking] = useState(false);
    const [paused, setPaused] = useState(false);
    const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

    const cancel = useCallback(() => {
        if (typeof window !== 'undefined' && window.speechSynthesis) {
            setSpeaking(false);
            setPaused(false);
            window.speechSynthesis.cancel();
        }
    }, []);

    useEffect(() => {
        const handleVoicesChanged = () => {
            setVoices(window.speechSynthesis.getVoices());
        };
        if (typeof window !== 'undefined' && window.speechSynthesis) {
            window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);
            handleVoicesChanged();
        }

        return () => {
            if (typeof window !== 'undefined' && window.speechSynthesis) {
                window.speechSynthesis.removeEventListener('voiceschanged', handleVoicesChanged);
                cancel();
            }
        };
    }, [cancel]);

    const speak = useCallback(({ text, onEnd }: { text: string; onEnd?: () => void }) => {
        if (!text || typeof window === 'undefined' || !window.speechSynthesis) return;

        // Ensure any previous speech is stopped and state is reset before starting a new one.
        cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        utteranceRef.current = utterance;
        
        const englishVoice = voices.find(voice => voice.lang.startsWith('en-') && voice.name.includes('Google')) 
                          || voices.find(voice => voice.lang.startsWith('en-'));
                          
        utterance.voice = englishVoice || null;
        utterance.lang = 'en-US';
        utterance.pitch = 1;
        utterance.rate = 1;
        
        utterance.onstart = () => {
            setSpeaking(true);
            setPaused(false);
        };

        utterance.onpause = () => {
            setSpeaking(true);
            setPaused(true);
        };
        
        utterance.onresume = () => {
             setSpeaking(true);
             setPaused(false);
        }

        utterance.onend = () => {
            setSpeaking(false);
            setPaused(false);
            utteranceRef.current = null;
            onEnd?.();
        };

        window.speechSynthesis.speak(utterance);
    }, [voices, cancel]);
    
    const pause = useCallback(() => {
        if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
            window.speechSynthesis.pause();
        }
    }, []);

    const resume = useCallback(() => {
        if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
        }
    }, []);

    return { speak, pause, resume, cancel, speaking, paused, utterance: utteranceRef.current };
};
