/**
 * @fileOverview A dialog for editing an existing manual certificate.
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
import { Loader2 } from 'lucide-react';
import type { Certificate } from '@/lib/curriculum/types';

const formSchema = z.object({
  userName: z.string().min(1, 'User Name is required.'),
  trackName: z.string().min(1, 'Track Name is required.'),
});

type EditManualCertificateDialogProps = {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onEdit: (data: { userName: string, trackName: string }) => Promise<void>;
    certificate: Certificate | null;
}

export function EditManualCertificateDialog({ isOpen, onOpenChange, onEdit, certificate }: EditManualCertificateDialogProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            userName: '',
            trackName: '',
        },
    });

    useEffect(() => {
        // Ensure form is reset with certificate data when it becomes available,
        // or with empty strings if it's not. This prevents uncontrolled -> controlled errors.
        form.reset({
            userName: certificate?.userName || '',
            trackName: certificate?.trackName || '',
        });
    }, [certificate, isOpen, form]);

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        setIsSubmitting(true);
        try {
            await onEdit(values);
            onOpenChange(false);
        } catch (error) {
            // Toast is handled by the parent component
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit Certificate</DialogTitle>
                    <DialogDescription>
                        Update the details for the certificate issued to "{certificate?.userName}".
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField control={form.control} name="userName" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Full Name</FormLabel>
                                <FormControl><Input placeholder="e.g., John Doe" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="trackName" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Track Name</FormLabel>
                                <FormControl><Input placeholder="e.g., Medical English" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <DialogFooter>
                            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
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
