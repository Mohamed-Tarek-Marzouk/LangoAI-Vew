/**
 * @fileOverview Client component for editing the certificate design.
 */
'use client';

import { useEffect, useState } from "react";
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { CertificatePreview } from "./certificate-preview";
import { getCertificateDesign, updateCertificateDesign, type CertificateDesign } from "@/lib/certificate-design-service";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

const formSchema = z.object({
  platformName: z.string().min(1, 'Platform name is required.'),
  logoUrl: z.string().url('Must be a valid URL for the logo.').or(z.literal('')),
});

export function CertificateDesignClient() {
    const [design, setDesign] = useState<CertificateDesign>({ platformName: 'LangoAI', logoUrl: '' });
    const [isLoading, setIsLoading] = useState(true);
    const { toast } = useToast();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            platformName: '',
            logoUrl: '',
        },
    });

    // Watch form values to update preview in real-time
    const watchedValues = form.watch();

    useEffect(() => {
        const fetchDesign = async () => {
            setIsLoading(true);
            try {
                const fetchedDesign = await getCertificateDesign();
                setDesign(fetchedDesign);
                // Ensure logoUrl is an empty string if null/undefined to avoid React warnings
                form.reset({
                    ...fetchedDesign,
                    logoUrl: fetchedDesign.logoUrl || '',
                });
            } catch (error) {
                toast({ title: "Error", description: "Could not load certificate design.", variant: "destructive" });
            } finally {
                setIsLoading(false);
            }
        };
        fetchDesign();
    }, [form, toast]);
    
    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        setIsLoading(true);
        try {
            await updateCertificateDesign(values);
            toast({ title: "Success!", description: "Certificate design has been updated." });
            setDesign(values); // Update the main design state
        } catch (error) {
            toast({ title: "Error", description: "Could not save the design.", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    }

    const sampleCertificate = {
        userName: "John Doe",
        trackName: "Sample Learning Track",
        completionDate: new Date(),
        certificateId: "LVC-SAMPLE-ID",
    };

    return (
        <div className="grid md:grid-cols-2 gap-8 items-start">
            <Card>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <CardHeader>
                            <CardTitle>Design Editor</CardTitle>
                            <CardDescription>
                                Customize the certificate template. Changes will be reflected in the live preview.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <FormField
                                control={form.control}
                                name="platformName"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Platform Name</FormLabel>
                                        <FormControl><Input placeholder="e.g., LangoAI" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name="logoUrl"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Logo URL (Optional)</FormLabel>
                                        <FormControl><Input placeholder="https://example.com/logo.png" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                        <CardFooter>
                            <Button type="submit" disabled={isLoading}>
                                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                Save Changes
                            </Button>
                        </CardFooter>
                    </form>
                </Form>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Live Preview</CardTitle>
                    <CardDescription>
                        This is what the certificate will look like with your changes.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="scale-[0.4] sm:scale-[0.5] md:scale-[0.6] lg:scale-100 origin-top-left">
                        <CertificatePreview 
                            {...sampleCertificate}
                            platformName={watchedValues.platformName || design.platformName}
                            logoUrl={watchedValues.logoUrl || design.logoUrl}
                        />
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
