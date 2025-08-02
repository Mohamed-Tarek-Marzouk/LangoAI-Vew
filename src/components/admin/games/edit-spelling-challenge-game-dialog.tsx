/**
 * @fileOverview A dialog component for adding or editing a spelling challenge game.
 */
'use client';

import { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Loader2, PlusCircle, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Game, SpellingChallenge } from '@/lib/curriculum/types';

const challengeSchema = z.object({
    term: z.string().min(1, 'Term is required.'),
    translation: z.string().min(1, 'Translation is required.'),
});

const formSchema = z.object({
  challenges: z.array(challengeSchema).min(1, 'At least one challenge is required.'),
});

type EditSpellingChallengeGameDialogProps = {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (data: { challenges: SpellingChallenge[] }) => Promise<void>;
    game: Game | null;
}

export function EditSpellingChallengeGameDialog({ isOpen, onOpenChange, onSave, game }: EditSpellingChallengeGameDialogProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { toast } = useToast();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            challenges: [],
        },
    });
    
    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "challenges",
    });

    useEffect(() => {
        if (game && game.type === 'spelling-challenge' && game.challenges) {
            form.reset({ challenges: game.challenges });
        } else {
            form.reset({ challenges: [{ term: '', translation: '' }] });
        }
    }, [game, form]);

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        setIsSubmitting(true);
        try {
            await onSave(values);
            toast({
                title: 'Success!',
                description: `Spelling Challenge game has been saved.`
            });
            onOpenChange(false);
        } catch (error) {
            console.error("Failed to save spelling challenge game", error);
            toast({
                title: 'Error',
                description: 'Could not save the game. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Edit Spelling Challenge</DialogTitle>
                    <DialogDescription>
                        Add, edit, or remove spelling words for this lesson. Audio will be added later.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <ScrollArea className="h-[60vh] pr-6">
                            <div className="space-y-4">
                                {fields.map((field, index) => (
                                    <div key={field.id} className="p-4 border rounded-lg relative">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="absolute top-2 right-2 h-7 w-7"
                                            onClick={() => remove(index)}
                                        >
                                            <Trash2 className="h-4 w-4 text-destructive" />
                                        </Button>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <FormField
                                                control={form.control}
                                                name={`challenges.${index}.term`}
                                                render={({ field }) => (
                                                    <FormItem><FormLabel>Term (English)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name={`challenges.${index}.translation`}
                                                render={({ field }) => (
                                                    <FormItem><FormLabel>Translation (Arabic)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                                )}
                                            />
                                        </div>
                                    </div>
                                ))}
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => append({ term: '', translation: '' })}
                                >
                                    <PlusCircle className="mr-2 h-4 w-4"/>
                                    Add Word
                                </Button>
                            </div>
                        </ScrollArea>
                        <DialogFooter>
                            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                Save Game
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
