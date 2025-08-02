/**
 * @fileOverview A dialog component for adding or editing a unit's final quiz.
 * It now orchestrates a workflow where the admin can choose between manual
 * form entry or JSON input for managing questions.
 */
'use client';

import { useEffect, useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '../ui/scroll-area';
import { ContentInputMethodSelector, type InputMethod } from './content-input-method-selector';
import { ManualQuestionEditor } from './manual-question-editor';
import { Textarea } from '../ui/textarea';
import type { QuizQuestion, Unit } from '@/lib/curriculum/types';

// Define the schema for a single question object
const questionSchema = z.object({
  questionText: z.string().min(1, 'Question text is required.'),
  options: z.array(z.string().min(1, 'Option cannot be empty.')).length(4, 'Must have exactly 4 options.'),
  correctAnswerIndex: z.number().min(0).max(3, 'Please select a correct answer.'),
});

// The main form schema now validates an array of question objects directly
const formSchema = z.object({
  questions: z.array(questionSchema).min(1, 'At least one question is required.'),
  passPercentage: z.coerce.number().min(0).max(100),
});

const quizJsonPlaceholder = `[
  {
    "questionText": "What is the capital of France?",
    "options": ["Paris", "London", "Rome", "Berlin"],
    "correctAnswerIndex": 0
  }
]`;

type EditFinalQuizDialogProps = {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (data: { questions: QuizQuestion[]; passPercentage: number }) => Promise<void>;
    unit: Partial<Unit> | null;
}

export function EditFinalQuizDialog({ isOpen, onOpenChange, onSave, unit }: EditFinalQuizDialogProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { toast } = useToast();
    const [inputMethod, setInputMethod] = useState<InputMethod>('select');
    const [jsonInput, setJsonInput] = useState('');

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            questions: [],
            passPercentage: 80,
        },
    });

    useEffect(() => {
        if (isOpen) {
            if (unit?.finalQuiz && unit.finalQuiz.length > 0) {
                form.reset({
                    questions: unit.finalQuiz,
                    passPercentage: unit.passPercentage || 80,
                });
                setInputMethod('manual');
            } else {
                form.reset({
                    questions: [],
                    passPercentage: 80,
                });
                setInputMethod('select');
            }
        }
    }, [unit, isOpen, form]);
    
    const handleSelectMethod = (method: InputMethod) => {
        if (method === 'ai') {
             toast({
                title: 'Coming Soon!',
                description: 'AI generation for final quizzes will be available in a future update.',
            });
            return;
        }
        setInputMethod(method);
        if (method === 'json') {
            // Pre-fill textarea with current questions if any
            setJsonInput(JSON.stringify(form.getValues('questions'), null, 2));
        }
    }

    const handleLoadFromJson = () => {
        try {
            const parsed = JSON.parse(jsonInput);
            const validation = z.array(questionSchema).safeParse(parsed);
            if (!validation.success) {
                const errorMessage = validation.error.errors.map(e => `${e.path.join('.')} - ${e.message}`).join(', ');
                toast({
                    title: 'Invalid JSON format',
                    description: `Error: ${errorMessage}`,
                    variant: 'destructive'
                });
                return;
            }
            form.setValue('questions', validation.data);
            setInputMethod('manual'); // Switch to manual editor to view/edit loaded questions
            toast({ title: 'Success', description: 'Questions loaded from JSON.' });
        } catch (e) {
            toast({ title: 'JSON Parse Error', description: 'The text is not valid JSON.', variant: 'destructive' });
        }
    };

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        setIsSubmitting(true);
        try {
            await onSave(values);
            toast({ title: 'Success!', description: `Final quiz for "${unit?.title}" has been saved.` });
            onOpenChange(false);
        } catch (error) {
            console.error("Failed to save final quiz", error);
            toast({ title: 'Error', description: 'Could not save the quiz.', variant: 'destructive' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderContent = () => {
        switch (inputMethod) {
            case 'select':
                return <ContentInputMethodSelector contentType="Quiz Questions" onSelectMethod={handleSelectMethod} />;
            case 'manual':
                return (
                    <FormProvider {...form}>
                        <form id="quiz-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <ScrollArea className="h-[55vh] pr-6">
                                <ManualQuestionEditor name="questions" />
                            </ScrollArea>
                            <FormField control={form.control} name="passPercentage" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Passing Percentage (%)</FormLabel>
                                    <FormControl><Input type="number" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        </form>
                    </FormProvider>
                );
            case 'json':
                return (
                    <FormProvider {...form}>
                         <div className="space-y-4">
                            <FormItem>
                                <FormLabel>Quiz Questions (JSON)</FormLabel>
                                <Textarea
                                    placeholder={quizJsonPlaceholder}
                                    className="h-[45vh] font-mono"
                                    value={jsonInput}
                                    onChange={(e) => setJsonInput(e.target.value)}
                                />
                                <FormDescription>Paste a valid JSON array of questions here.</FormDescription>
                            </FormItem>
                             <Button type="button" onClick={handleLoadFromJson}>Parse and Load JSON</Button>
                         </div>
                    </FormProvider>
                );
            default:
                return null;
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl">
                <DialogHeader>
                    <DialogTitle>Edit Final Quiz for "{unit?.title}"</DialogTitle>
                    <DialogDescription>
                        Manage the final assessment for this unit.
                    </DialogDescription>
                </DialogHeader>
                
                {renderContent()}

                <DialogFooter className="mt-4">
                    {inputMethod !== 'select' && (
                         <Button type="button" variant="ghost" onClick={() => setInputMethod('select')}>Change Method</Button>
                    )}
                    <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>Cancel</Button>
                    {inputMethod === 'manual' && (
                        <Button type="submit" form="quiz-form" disabled={isSubmitting}>
                            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                            Save Quiz
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
