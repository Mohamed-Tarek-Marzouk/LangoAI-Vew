/**
 * @fileOverview A form for users to verify their details before receiving a certificate.
 */
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/user-stats-context';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

const formSchema = z.object({
  certificateFullName: z.string().min(3, 'Full name is required.'),
  fatherName: z.string().min(3, "Father's name is required."),
  dateOfBirth: z.string().min(1, 'Date of birth is required.'),
  country: z.string().min(2, 'Country is required.'),
});

type CertificateVerificationFormProps = {
    curriculumId: string;
};

export function CertificateVerificationForm({ curriculumId }: CertificateVerificationFormProps) {
    const { userProfile, saveCertificateVerificationData } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            certificateFullName: userProfile?.name || '',
            fatherName: '',
            dateOfBirth: '',
            country: '',
        },
    });

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        setIsSubmitting(true);
        try {
            await saveCertificateVerificationData(curriculumId, values);
            router.push('/profile');
        } catch (error) {
            console.error("Failed to save verification data", error);
            toast({
                title: 'Error',
                description: 'Could not save your details. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            <Alert variant="destructive">
                <ShieldCheck className="h-4 w-4" />
                <AlertTitle>Important: Please Review Carefully</AlertTitle>
                <AlertDescription>
                    These details will be used to generate your certificate and cannot be changed later.
                </AlertDescription>
            </Alert>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField control={form.control} name="certificateFullName" render={({ field }) => (
                        <FormItem><FormLabel>Full Name (as on certificate)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                     <FormField control={form.control} name="fatherName" render={({ field }) => (
                        <FormItem><FormLabel>Father's Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <div className="grid grid-cols-2 gap-4">
                         <FormField control={form.control} name="dateOfBirth" render={({ field }) => (
                            <FormItem><FormLabel>Date of Birth</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                         <FormField control={form.control} name="country" render={({ field }) => (
                            <FormItem><FormLabel>Country</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                    </div>
                    <Button type="submit" disabled={isSubmitting} className="w-full">
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                        Confirm and Get Certificate
                    </Button>
                </form>
            </Form>
        </div>
    );
}
