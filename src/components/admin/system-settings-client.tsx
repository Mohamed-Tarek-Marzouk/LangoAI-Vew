/**
 * @fileOverview Client component to manage global system settings.
 */
'use client';

import { useEffect, useState } from "react";
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormDescription, FormMessage } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getSystemSettings, updateSystemSettings } from "@/lib/system-settings-service";
import { Separator } from "../ui/separator";

const formSchema = z.object({
  onboardingQuizEnabled: z.boolean().default(true),
  placementTestEnabled: z.boolean().default(true),
  googleAuthEnabled: z.boolean().default(true),
  emailAuthEnabled: z.boolean().default(true),
  emailVerificationRequired: z.boolean().default(true),
  defaultStartingCoins: z.coerce.number().min(0).default(100),
});

export function SystemSettingsClient() {
    const [isLoading, setIsLoading] = useState(true);
    const { toast } = useToast();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            onboardingQuizEnabled: true,
            placementTestEnabled: true,
            googleAuthEnabled: true,
            emailAuthEnabled: true,
            emailVerificationRequired: true,
            defaultStartingCoins: 100,
        },
    });

    useEffect(() => {
        const fetchSettings = async () => {
            setIsLoading(true);
            try {
                const settings = await getSystemSettings();
                form.reset(settings);
            } catch (error) {
                console.error("Failed to fetch system settings", error);
                toast({ title: "Error", description: "Could not load system settings.", variant: "destructive" });
            } finally {
                setIsLoading(false);
            }
        };
        fetchSettings();
    }, [form, toast]);

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        setIsLoading(true);
        try {
            await updateSystemSettings(values);
            toast({ title: "Success", description: "System settings have been updated." });
        } catch (error) {
            console.error("Failed to update settings", error);
            toast({ title: "Error", description: "Could not save settings.", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <CardHeader>
                        <CardTitle>System Settings</CardTitle>
                        <CardDescription>Control global features and modes for the entire application.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-8">
                        <div>
                            <h3 className="text-lg font-medium mb-4">Economy</h3>
                             <FormField control={form.control} name="defaultStartingCoins" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Default Starting Coins</FormLabel>
                                    <FormControl><Input type="number" {...field} /></FormControl>
                                    <FormDescription>The number of coins a new user receives upon registration.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        </div>
                        
                        <Separator />

                        <div>
                            <h3 className="text-lg font-medium mb-4">Authentication</h3>
                            <div className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="googleAuthEnabled"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                            <div className="space-y-0.5">
                                                <FormLabel className="text-base">Google Sign-In</FormLabel>
                                                <FormDescription>Allow users to sign in with their Google account.</FormDescription>
                                            </div>
                                            <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="emailAuthEnabled"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                            <div className="space-y-0.5">
                                                <FormLabel className="text-base">Email & Password Sign-In</FormLabel>
                                                <FormDescription>Allow users to sign up and sign in using an email and password.</FormDescription>
                                            </div>
                                            <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="emailVerificationRequired"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                            <div className="space-y-0.5">
                                                <FormLabel className="text-base">Require Email Verification</FormLabel>
                                                <FormDescription>Force new users to verify their email address before they can log in.</FormDescription>
                                            </div>
                                            <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>

                        <Separator />

                        <div>
                             <h3 className="text-lg font-medium mb-4">Features</h3>
                             <div className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="onboardingQuizEnabled"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                            <div className="space-y-0.5">
                                                <FormLabel className="text-base">Dynamic Onboarding Quiz</FormLabel>
                                                <FormDescription>If off, users only select a profession during onboarding.</FormDescription>
                                            </div>
                                            <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="placementTestEnabled"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                            <div className="space-y-0.5">
                                                <FormLabel className="text-base">Enable Placement Test</FormLabel>
                                                <FormDescription>New users will take a placement test after onboarding.</FormDescription>
                                            </div>
                                            <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                        </FormItem>
                                    )}
                                />
                             </div>
                        </div>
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
    );
}
