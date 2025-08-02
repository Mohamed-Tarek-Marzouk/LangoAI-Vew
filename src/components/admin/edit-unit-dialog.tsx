/**
 * @fileOverview A dialog component for editing an existing unit.
 * It uses react-hook-form for form state management and Zod for validation.
 */
'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Unit } from '@/lib/curriculum/types';

const formSchema = z.object({
  title: z.string().min(1, 'Title is required.'),
  unitCode: z.string().min(1, 'Unit Code is required (e.g., A0.1).'),
  description: z.string().optional(),
  order: z.coerce.number().min(0, 'Order must be a positive number.'),
});

type EditUnitDialogProps = {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onEditUnit: (data: z.infer<typeof formSchema>) => Promise<void>;
    unit: Unit | null;
}

export function EditUnitDialog({ isOpen, onOpenChange, onEditUnit, unit }: EditUnitDialogProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { toast } = useToast();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: '',
            unitCode: '',
            description: '',
            order: 0,
        },
    });

    useEffect(() => {
        if (unit) {
            form.reset(unit);
        }
    }, [unit, form]);

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        setIsSubmitting(true);
        try {
            await onEditUnit(values);
            toast({
                title: 'Success!',
                description: `Unit "${values.title}" has been updated.`
            });
            onOpenChange(false);
        } catch (error) {
            console.error("Failed to edit unit", error);
            toast({
                title: 'Error',
                description: 'Could not update the unit. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => {
            if (!isSubmitting) onOpenChange(open);
        }}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit Unit</DialogTitle>
                    <DialogDescription>
                        Update the details for the "{unit?.title}" unit. The ID cannot be changed.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField control={form.control} name="title" render={({ field }) => (
                            <FormItem><FormLabel>Title</FormLabel><FormControl><Input placeholder="e.g., Basic Grammar" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormItem>
                            <FormLabel>ID (Slug)</FormLabel>
                            <FormControl>
                                <Input disabled value={unit?.id ?? ''} />
                            </FormControl>
                        </FormItem>
                        <FormField control={form.control} name="unitCode" render={({ field }) => (
                            <FormItem><FormLabel>Unit Code</FormLabel><FormControl><Input placeholder="e.g., A0.1" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={form.control} name="description" render={({ field }) => (
                            <FormItem><FormLabel>Description (Optional)</FormLabel><FormControl><Textarea placeholder="A brief description of the unit." {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={form.control} name="order" render={({ field }) => (
                            <FormItem><FormLabel>Order</FormLabel><FormControl><Input type="number" placeholder="0" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />

                        <DialogFooter>
                            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={isSubmitting}>Cancel</Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                Save Changes
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
