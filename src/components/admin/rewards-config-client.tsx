/**
 * @fileOverview Client component to manage reward settings.
 */
'use client';

import { useEffect, useState } from "react";
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getRewardSettings, updateRewardSettings } from "@/lib/rewards-service";
import type { RewardSettings } from "@/lib/curriculum/types";

const formSchema = z.object({
  lessonCompletion: z.coerce.number().min(0),
  quizAfterLesson: z.coerce.number().min(0),
  finalQuizCompletion: z.coerce.number().min(0),
  levelAssessmentCompletion: z.coerce.number().min(0),
  finalTrackExamCompletion: z.coerce.number().min(0),
  flashcardSetCompletion: z.coerce.number().min(0),
});

export function RewardsConfigClient() {
    const [isLoading, setIsLoading] = useState(true);
    const { toast } = useToast();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            lessonCompletion: 10,
            quizAfterLesson: 5,
            finalQuizCompletion: 25,
            levelAssessmentCompletion: 50,
            finalTrackExamCompletion: 100,
            flashcardSetCompletion: 5,
        },
    });

    useEffect(() => {
        const fetchSettings = async () => {
            setIsLoading(true);
            try {
                const settings = await getRewardSettings();
                form.reset(settings);
            } catch (error) {
                console.error("Failed to fetch reward settings", error);
                toast({ title: "Error", description: "Could not load settings.", variant: "destructive" });
            } finally {
                setIsLoading(false);
            }
        };
        fetchSettings();
    }, [form, toast]);

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        setIsLoading(true);
        try {
            await updateRewardSettings(values);
            toast({ title: "Success", description: "Reward settings have been updated." });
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
                        <CardTitle>Coin Rewards</CardTitle>
                        <CardDescription>Define how many coins are awarded for each action.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        <FormField control={form.control} name="lessonCompletion" render={({ field }) => (
                            <FormItem><FormLabel>Lesson Completion</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={form.control} name="quizAfterLesson" render={({ field }) => (
                            <FormItem><FormLabel>Quiz After Lesson</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                         <FormField control={form.control} name="finalQuizCompletion" render={({ field }) => (
                            <FormItem><FormLabel>Unit Final Quiz Completion</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={form.control} name="levelAssessmentCompletion" render={({ field }) => (
                            <FormItem><FormLabel>Level Assessment Completion</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={form.control} name="finalTrackExamCompletion" render={({ field }) => (
                            <FormItem><FormLabel>Final Track Exam Completion</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={form.control} name="flashcardSetCompletion" render={({ field }) => (
                            <FormItem><FormLabel>Flashcard Set Completion</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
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
