/**
 * @fileOverview A dialog component for editing a lesson.
 * All content must be managed manually.
 */
'use client';

import { useState, useEffect } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Lesson } from '@/lib/curriculum/types';
import { ScrollArea } from '../ui/scroll-area';
import { Separator } from '../ui/separator';
import { ManualGrammarEditor } from './manual-grammar-editor';
import { ManualQuestionEditor } from './manual-question-editor';
import { ManualVocabularyEditor } from './manual-vocabulary-editor';

const vocabularySchema = z.array(z.object({
    term: z.string().min(1, "Term is required."),
    translation: z.string().min(1, "Translation is required."),
}));

const grammarSchema = z.array(z.object({
    rule: z.string().min(1, "Rule text is required."),
    example: z.string().min(1, "Example text is required."),
}));

const quizSchema = z.array(z.object({
    questionText: z.string().min(1, 'Question text is required.'),
    options: z.array(z.string().min(1, "Option cannot be empty.")).length(4, 'Must have exactly 4 options.'),
    correctAnswerIndex: z.number().min(0).max(3, 'Please select a correct answer.'),
}));

const formSchema = z.object({
  title: z.string().min(1, 'Title is required.'),
  slug: z.string().min(3, 'Slug must be at least 3 characters.').regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens.'),
  order: z.coerce.number().min(0, 'Order must be a positive number.'),
  mainContent: z.string().min(1, 'Main content is required.'),
  vocabulary: vocabularySchema,
  grammar: grammarSchema,
  quiz: quizSchema,
  grammarTopic: z.string().optional(),
  audioEmbedCode: z.string().optional(),
});

type EditLessonDialogProps = {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onEditLesson: (data: Omit<Lesson, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
    lesson: Lesson | null;
    curriculumId: string;
    unitId: string;
}

export function EditLessonDialog({ isOpen, onOpenChange, onEditLesson, lesson }: EditLessonDialogProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { toast } = useToast();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: '',
            slug: '',
            order: 0,
            mainContent: '',
            vocabulary: [],
            grammar: [],
            quiz: [],
            grammarTopic: '',
            audioEmbedCode: '',
        },
    });

    useEffect(() => {
        if (lesson) {
            form.reset({
                ...lesson,
                vocabulary: lesson.vocabulary || [],
                grammar: lesson.grammar || [],
                quiz: lesson.quiz || [],
                grammarTopic: lesson.grammarTopic || '',
                audioEmbedCode: lesson.audioEmbedCode || '',
            });
        }
    }, [lesson, form]);
    
    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        setIsSubmitting(true);
        try {
            await onEditLesson(values as Omit<Lesson, 'id' | 'createdAt' | 'updatedAt'>);
            toast({
                title: 'Success!',
                description: `Lesson "${values.title}" has been updated.`
            });
            onOpenChange(false);
        } catch (error) {
            console.error("Failed to edit lesson", error);
            toast({
                title: 'Error',
                description: 'Could not update the lesson. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl">
                <DialogHeader>
                    <DialogTitle>Edit Lesson</DialogTitle>
                    <DialogDescription>
                        Update the details for the "{lesson?.title}" lesson.
                    </DialogDescription>
                </DialogHeader>
                <FormProvider {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <ScrollArea className="h-[60vh] pr-6">
                            <div className="space-y-4">
                               <FormField control={form.control} name="title" render={({ field }) => (
                                    <FormItem><FormLabel>Title</FormLabel><FormControl><Input placeholder="e.g., Introduction to Tenses" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <FormField control={form.control} name="slug" render={({ field }) => (
                                    <FormItem><FormLabel>Slug</FormLabel><FormControl><Input placeholder="e.g., introduction-to-tenses" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <FormField control={form.control} name="order" render={({ field }) => (
                                    <FormItem><FormLabel>Order</FormLabel><FormControl><Input type="number" placeholder="0" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <FormField control={form.control} name="mainContent" render={({ field }) => (
                                    <FormItem><FormLabel>Main Content (English)</FormLabel><FormControl><Textarea rows={8} placeholder="The main text of the lesson..." {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                
                                <Separator />
                                <h3 className="text-lg font-semibold pt-4">Custom Audio</h3>
                                 <FormField control={form.control} name="audioEmbedCode" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Audio Embed Code</FormLabel>
                                        <FormControl>
                                            <Textarea placeholder='<iframe src="..."></iframe>' {...field} />
                                        </FormControl>
                                        <FormDescription>Optional: Paste an iframe or other embed code for an audio player.</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )} />

                                <Separator />

                                <h3 className="text-lg font-semibold pt-4">Vocabulary</h3>
                                <ManualVocabularyEditor />

                                <h3 className="text-lg font-semibold pt-4">Grammar Focus</h3>
                                <ManualGrammarEditor />
                                
                                 <FormField control={form.control} name="grammarTopic" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Grammar Topic ID</FormLabel>
                                        <FormControl><Input placeholder="e.g., present_simple" {...field} /></FormControl>
                                        <FormDescription>An ID to group related grammar exercises (e.g., 'conditional-type-1').</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                                
                                <h3 className="text-lg font-semibold pt-4">Quiz</h3>
                                <ManualQuestionEditor name="quiz" />
                                
                            </div>
                        </ScrollArea>
                        <DialogFooter>
                            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                Save Changes
                            </Button>
                        </DialogFooter>
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    );
}
