/**
 * @fileOverview A dialog component for adding a new curriculum.
 * It uses react-hook-form for form state management and Zod for validation.
 */
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from '@/components/ui/switch';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Curriculum } from '@/lib/curriculum/types';

const formSchema = z.object({
  id: z.string().min(3, 'ID must be at least 3 characters.').regex(/^[a-z0-9-]+$/, 'ID can only contain lowercase letters, numbers, and hyphens.'),
  title: z.string().min(1, 'Title is required.'),
  description: z.string().min(1, 'Description is required.'),
  level: z.string().min(1, 'Level is required.'),
  published: z.boolean().default(false),
  professions: z.string().min(1, 'At least one profession is required.'),
  price: z.coerce.number().min(0).default(0),
});

type AddCurriculumDialogProps = {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onAddCurriculum: (data: Omit<Curriculum, 'createdAt' | 'updatedAt' | 'finalExam' | 'finalExamPassPercentage'>) => Promise<void>;
}

export function AddCurriculumDialog({ isOpen, onOpenChange, onAddCurriculum }: AddCurriculumDialogProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { toast } = useToast();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            id: '',
            title: '',
            description: '',
            level: 'A0-A1',
            published: false,
            professions: '',
            price: 0,
        },
    });

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        setIsSubmitting(true);
        try {
            const professionsArray = values.professions.split(',').map(p => p.trim()).filter(Boolean);
            await onAddCurriculum({ ...values, professions: professionsArray });
            toast({
                title: 'Success!',
                description: `Curriculum "${values.title}" has been created.`
            });
            form.reset();
            onOpenChange(false);
        } catch (error) {
            console.error("Failed to add curriculum", error);
            toast({
                title: 'Error',
                description: 'Could not create the curriculum. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add New Curriculum</DialogTitle>
                    <DialogDescription>
                        Create a new learning track. The ID should be a URL-friendly slug (e.g., 'software-engineering').
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField control={form.control} name="title" render={({ field }) => (
                            <FormItem><FormLabel>Title</FormLabel><FormControl><Input placeholder="e.g., Software Engineering" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                         <FormField control={form.control} name="id" render={({ field }) => (
                            <FormItem><FormLabel>ID (Slug)</FormLabel><FormControl><Input placeholder="e.g., software-engineering" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={form.control} name="description" render={({ field }) => (
                            <FormItem><FormLabel>Description</FormLabel><FormControl><Input placeholder="A brief description of the track." {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={form.control} name="level" render={({ field }) => (
                            <FormItem><FormLabel>Level</FormLabel><FormControl><Input placeholder="e.g., A0-A1" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                         <FormField control={form.control} name="price" render={({ field }) => (
                            <FormItem><FormLabel>Price (Coins)</FormLabel><FormControl><Input type="number" placeholder="0" {...field} /></FormControl>
                            <FormDescription>Set to 0 for a free track.</FormDescription>
                            <FormMessage /></FormItem>
                        )} />
                        <FormField control={form.control} name="professions" render={({ field }) => (
                            <FormItem><FormLabel>Professions</FormLabel><FormControl><Input placeholder="e.g., Engineer, Student" {...field} /></FormControl>
                            <FormDescription>A comma-separated list of professions this track applies to.</FormDescription>
                            <FormMessage /></FormItem>
                        )} />
                        <FormField control={form.control} name="published" render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                <div className="space-y-0.5">
                                    <FormLabel>Publish</FormLabel>
                                    <FormDescription>Make this curriculum available to users.</FormDescription>
                                </div>
                                <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                            </FormItem>
                        )} />
                        <DialogFooter>
                            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                Create Curriculum
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
