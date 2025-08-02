/**
 * @fileOverview A dialog component for adding or editing a grammar builder game.
 */
'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Game } from '@/lib/curriculum/types';

const formSchema = z.object({
  sentence: z.string().min(1, 'Sentence is required.'),
});

type EditGrammarBuilderGameDialogProps = {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (data: { sentence: string }) => Promise<void>;
    game: Game | null; // A full Game object, which could be new or existing
}

export function EditGrammarBuilderGameDialog({ isOpen, onOpenChange, onSave, game }: EditGrammarBuilderGameDialogProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { toast } = useToast();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            sentence: '',
        },
    });

    useEffect(() => {
        if (game && game.type === 'grammar-builder' && game.sentence) {
            form.setValue('sentence', game.sentence);
        } else {
            form.reset({ sentence: '' });
        }
    }, [game, form]);

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        setIsSubmitting(true);
        try {
            await onSave(values);
            toast({
                title: 'Success!',
                description: `Grammar Builder game has been saved.`
            });
            onOpenChange(false);
        } catch (error) {
            console.error("Failed to save grammar builder game", error);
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
            <DialogContent className="max-w-xl">
                <DialogHeader>
                    <DialogTitle>Edit Grammar Builder Game</DialogTitle>
                    <DialogDescription>
                        Enter a correct sentence. The system will shuffle the words for the player.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="sentence"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Correct Sentence</FormLabel>
                                    <FormControl>
                                        <Textarea 
                                            placeholder="e.g., The engineer tests the concrete strength." 
                                            rows={3}
                                            {...field} 
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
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
