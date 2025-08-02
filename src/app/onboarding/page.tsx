/**
 * @fileOverview This page handles the user onboarding process.
 * It dynamically displays a quiz based on system settings or a simple
 * profession selector if the quiz is disabled. It collects user information
 * and saves it to their profile.
 */

'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/user-stats-context';
import { useToast } from '@/hooks/use-toast';
import { getOnboardingQuestions } from '@/lib/onboarding-service';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, UserCheck } from 'lucide-react';
import type { OnboardingQuestion } from '@/lib/curriculum/types';
import { getSystemSettings } from '@/lib/system-settings-service';
import { Skeleton } from '@/components/ui/skeleton';
import { learningTracksData } from '@/lib/learning-tracks';

/**
 * The main component for the Onboarding page.
 */
export default function OnboardingPage() {
  const router = useRouter();
  const { completeOnboarding } = useAuth();
  const { toast } = useToast();

  const [questions, setQuestions] = useState<OnboardingQuestion[]>([]);
  const [isQuizEnabled, setIsQuizEnabled] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Get a unique list of professions from the learning tracks data.
  const professions = Array.from(
    new Set(learningTracksData.flatMap((track) => track.professions))
  );

  const form = useForm({
    defaultValues: {},
  });

  /**
   * Effect to fetch system settings and onboarding questions.
   * This determines whether to show the full dynamic quiz or just the profession selector.
   */
  useEffect(() => {
    async function fetchOnboardingConfig() {
      setIsLoading(true);
      try {
        const settings = await getSystemSettings();
        setIsQuizEnabled(settings.onboardingQuizEnabled ?? false);

        if (settings.onboardingQuizEnabled) {
          const fetchedQuestions = await getOnboardingQuestions();
          setQuestions(fetchedQuestions);
          // Set default form values based on the fetched questions to prevent "uncontrolled to controlled" error.
          const defaultValues = fetchedQuestions.reduce((acc, q) => {
            acc[q.fieldName] = '';
            return acc;
          }, {} as Record<string, any>);
          form.reset(defaultValues);
        } else {
            // Set a default value for the profession selector
            form.reset({ profession: '' });
        }
      } catch (error) {
        console.error('Failed to load onboarding configuration:', error);
        toast({
          title: 'Error',
          description: 'Could not load onboarding. Please try refreshing.',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    }
    fetchOnboardingConfig();
  }, [form, toast]);

  /**
   * Handles form submission.
   * It gathers the answers and calls the context function to save them.
   */
  const onSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
        const dataToSend: any = { ...data };

        if (!isQuizEnabled) {
             if (!data.profession) {
                toast({ title: 'Profession Required', description: 'Please select your professional field.', variant: 'destructive' });
                setIsSubmitting(false);
                return;
            }
            dataToSend.profession = data.profession;
        } else {
             const professionQuestion = questions.find(q => q.type === 'profession-select');
            if (professionQuestion && data[professionQuestion.fieldName]) {
                dataToSend.profession = data[professionQuestion.fieldName];
            } else if (professionQuestion?.required) {
                 toast({ title: 'Profession Required', description: 'Please select your professional field.', variant: 'destructive' });
                 setIsSubmitting(false);
                 return;
            }
        }
       
      await completeOnboarding(dataToSend);
      // The auth context will handle redirection after completion.
    } catch (error) {
      console.error('Onboarding submission failed:', error);
      toast({
        title: 'Submission Failed',
        description:
          error instanceof Error ? error.message : 'An unexpected error occurred.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Renders the appropriate input field based on the question type.
   */
  const renderQuestion = (question: OnboardingQuestion) => {
    const fieldName = question.fieldName as any;

    switch (question.type) {
      case 'profession-select':
        return (
          <FormField
            key={question.id}
            control={form.control}
            name={fieldName}
            rules={{ required: question.required }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{question.questionText}{question.required && ' *'}</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger><SelectValue placeholder="Select your field..." /></SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {professions.map((prof) => (
                      <SelectItem key={prof} value={prof}>{prof}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        );
      // Other cases like 'text', 'multiple-choice' would go here.
      default:
         return (
             <FormField
                key={question.id}
                control={form.control}
                name={fieldName}
                rules={{ required: question.required }}
                render={({ field }) => (
                <FormItem>
                    <FormLabel>{question.questionText}{question.required && ' *'}</FormLabel>
                    <FormControl>
                    <Input placeholder="Your answer..." {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
                )}
            />
         )
    }
  };
  
   const renderContent = () => {
    if (isLoading) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
            </div>
        )
    }

    if (isQuizEnabled) {
        return questions.map(renderQuestion);
    }

    // Simplified view when the quiz is disabled
    return (
      <FormField
        control={form.control}
        name="profession"
        rules={{ required: true }}
        render={({ field }) => (
          <FormItem>
            <FormLabel>What is your professional field? *</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select your field..." />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {professions.map((prof) => (
                  <SelectItem key={prof} value={prof}>{prof}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
    );
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-xl">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader className="text-center">
              <UserCheck className="mx-auto h-12 w-12 text-primary" />
              <CardTitle className="font-headline text-2xl mt-4">
                Tell us about yourself
              </CardTitle>
              <CardDescription>
                This will help us personalize your learning experience.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {renderContent()}
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Finish Setup
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
