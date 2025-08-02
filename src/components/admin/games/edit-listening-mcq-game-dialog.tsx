/**
 * @fileOverview A dialog component for adding or editing a listening MCQ game.
 */
'use client';

import { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Loader2, Trash2, PlusCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import type { Game } from '@/lib/curriculum/types';

const formSchema = z.object({
  sentence: z.string().min(1, 'Sentence is required.'),
  correctAnswer: z.string().min(1, 'Correct answer is required.'),
  options: z.array(z.string().min(1, "Option cannot be empty.")).min(2, 'At least two options are required.'),
});

type EditListeningMcqGameDialogProps = {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (data: z.infer<typeof formSchema>) => Promise<void>;
    game: Game | null;
}

export function EditListeningMcqGameDialog({ isOpen, onOpenChange, onSave, game }: EditListeningMcqGameDialogProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { toast } = useToast();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            sentence: '',
            correctAnswer: '',
            options: [],
        },
    });

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "options",
    });

    useEffect(() => {
        if (game && game.type === 'listening-mcq') {
            form.reset({
                sentence: game.sentence || '',
                correctAnswer: game.correctAnswer || '',
                options: game.options || [],
            });
        } else {
            form.reset({
                sentence: '',
                correctAnswer: '',
                options: [],
            });
        }
    }, [game, form]);

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        setIsSubmitting(true);
        try {
            if (!values.options.includes(values.correctAnswer)) {
                toast({ title: 'Validation Error', description: 'The correct answer must be one of the options.', variant: 'destructive' });
                setIsSubmitting(false);
                return;
            }
            await onSave(values);
            toast({ title: 'Success!', description: `Game has been saved.` });
            onOpenChange(false);
        } catch (error) {
            console.error("Failed to save game", error);
            toast({ title: 'Error', description: 'Could not save the game. Please try again.', variant: 'destructive' });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl">
                <DialogHeader>
                    <DialogTitle>Edit Listening MCQ Game</DialogTitle>
                    <DialogDescription>
                        Enter an English sentence and provide the correct Arabic translation and distractor options. Audio can be added later.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <ScrollArea className="h-[60vh] pr-6">
                            <div className="space-y-4">
                                <div className="p-4 border rounded-lg space-y-4">
                                    <FormField control={form.control} name="sentence" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>English Sentence</FormLabel>
                                            <FormControl><Input placeholder="e.g., The engineer is inspecting the bridge." {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )} />
                                </div>
                                
                                <Separator />

                                <div className="p-4 border rounded-lg space-y-4">
                                     <FormField control={form.control} name="correctAnswer" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Correct Answer (Arabic)</FormLabel>
                                            <FormControl><Input {...field} /></FormControl>
                                            <FormDescription>This must match one of the options below.</FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )} />

                                    <div>
                                        <FormLabel>Options (Arabic)</FormLabel>
                                        <div className="space-y-2 mt-2">
                                            {fields.map((field, index) => (
                                                 <div key={field.id} className="flex items-center gap-2">
                                                     <FormField
                                                        control={form.control}
                                                        name={`options.${index}`}
                                                        render={({ field: optionField }) => (
                                                            <FormItem className="flex-1">
                                                                <FormControl><Input {...field} /></FormControl>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                                                        <Trash2 className="h-4 w-4 text-destructive" />
                                                    </Button>
                                                 </div>
                                            ))}
                                        </div>
                                         <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => append('')}>
                                            <PlusCircle className="mr-2 h-4 w-4" /> Add Option
                                        </Button>
                                    </div>
                                    {game?.audioUrl && (
                                        <div>
                                            <Label>Current Audio</Label>
                                            <audio controls src={game.audioUrl} className="w-full mt-2" />
                                        </div>
                                    )}
                                </div>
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
