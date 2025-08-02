/**
 * @fileOverview This component renders the login and sign-up page.
 * It provides methods for authentication via Google or email/password,
 * and includes a password reset flow. It now adapts to admin-controlled settings.
 */

'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  GoogleAuthProvider,
  signInWithPopup,
  type FirebaseError,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
} from 'firebase/auth';
import { auth, sendPasswordResetEmail } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { getSystemSettings } from '@/lib/system-settings-service';
import type { SystemSettings } from '@/lib/curriculum/types';

const formSchema = z.object({
  name: z.string().optional(),
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z
    .string()
    .min(6, { message: 'Password must be at least 6 characters.' }),
});

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [isSendingReset, setIsSendingReset] = useState(false);
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [settingsLoading, setSettingsLoading] = useState(true);

  useEffect(() => {
    getSystemSettings()
      .then(setSettings)
      .catch(() => {
        toast({ title: 'Error', description: 'Could not load system settings.', variant: 'destructive' });
      })
      .finally(() => setSettingsLoading(false));
  }, [toast]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: '', email: '', password: '' },
  });

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      // The onAuthStateChanged listener in AuthProvider will handle redirection
    } catch (error) {
      const firebaseError = error as FirebaseError;
      if (firebaseError.code === 'auth/popup-closed-by-user') return;
      console.error('Error during Google sign-in:', error);
      toast({ title: 'Sign-in Error', description: 'Could not sign you in with Google. Please try again.', variant: 'destructive' });
    }
  };

  const handlePasswordReset = async () => {
    if (!resetEmail) {
      toast({ title: 'Email Required', description: 'Please enter your email address.', variant: 'destructive' });
      return;
    }
    setIsSendingReset(true);
    try {
      await sendPasswordResetEmail(auth, resetEmail);
      toast({ title: 'Password Reset Email Sent', description: 'Check your inbox for a link to reset your password.' });
      setIsForgotPasswordOpen(false);
      setResetEmail('');
    } catch (error) {
      const firebaseError = error as FirebaseError;
      toast({ title: 'Error', description: firebaseError.code === 'auth/user-not-found' ? 'No account found with this email.' : 'Failed to send reset email.', variant: 'destructive' });
    } finally {
      setIsSendingReset(false);
    }
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    const { email, password, name } = values;

    try {
      if (isSignUp) {
        if (!name || name.trim().length === 0) {
          form.setError('name', { type: 'manual', message: 'Please enter your name.' });
          setIsLoading(false);
          return;
        }
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
        
        if (settings?.emailVerificationRequired) {
          await sendEmailVerification(userCredential.user);
          router.push('/verify-email');
          toast({ title: 'Account Created', description: "Welcome! Please verify your email to continue." });
        } else {
          // The auth context will handle redirection after completion.
          toast({ title: 'Account Created', description: "Welcome! Let's get you set up." });
          router.push('/');
        }
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        // Redirect explicitly here to fix the "stuck on login page" bug
        router.push('/');
      }
    } catch (error) {
      const firebaseError = error as FirebaseError;
      let description = 'An unexpected error occurred. Please try again.';
      if (isSignUp) {
        if (firebaseError.code === 'auth/email-already-in-use') description = 'This email is already in use.';
        else if (firebaseError.code === 'auth/weak-password') description = 'The password is too weak.';
      } else {
        if (['auth/user-not-found', 'auth/invalid-email', 'auth/invalid-credential'].includes(firebaseError.code)) {
          description = 'The email or password you entered is incorrect.';
        }
      }
      toast({ title: isSignUp ? 'Sign-up Failed' : 'Sign-in Failed', description, variant: 'destructive' });
      setIsLoading(false); // Only set loading to false on error, success will redirect
    }
  };

  if (settingsLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  const noAuthMethodsEnabled = !settings?.googleAuthEnabled && !settings?.emailAuthEnabled;

  return (
    <>
      <div className="flex items-center justify-center min-h-screen bg-background p-4">
        <Card className="w-full max-w-sm">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
                <Image src="https://i.postimg.cc/L8L14xz3/logo-lango-ai-removed-bg.png" alt="LangoAI Logo" width={64} height={64} />
            </div>
            <CardTitle className="font-headline text-3xl">{isSignUp ? 'Create an Account' : 'Welcome back!'}</CardTitle>
            <CardDescription>{isSignUp ? 'Enter your details to start your learning journey.' : 'Sign in to continue your learning journey.'}</CardDescription>
          </CardHeader>
          <CardContent>
            {noAuthMethodsEnabled ? (
              <div className="text-center text-muted-foreground p-4 border rounded-md">
                Sign-ins are currently disabled by the administrator.
              </div>
            ) : (
              <>
                {settings?.emailAuthEnabled && (
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      {isSignUp && (
                        <FormField control={form.control} name="name" render={({ field }) => (
                          <FormItem><FormLabel>Name</FormLabel><FormControl><Input placeholder="John Doe" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                      )}
                      <FormField control={form.control} name="email" render={({ field }) => (
                        <FormItem><FormLabel>Email</FormLabel><FormControl><Input placeholder="name@example.com" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <FormField control={form.control} name="password" render={({ field }) => (
                        <FormItem>
                          <div className="flex justify-between items-center">
                            <FormLabel>Password</FormLabel>
                            {!isSignUp && (<Button type="button" variant="link" size="sm" className="p-0 h-auto text-xs" onClick={() => setIsForgotPasswordOpen(true)}>Forgot Password?</Button>)}
                          </div>
                          <FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl><FormMessage />
                        </FormItem>
                      )} />
                      <Button type="submit" className="w-full" disabled={isLoading}>{isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} {isSignUp ? 'Sign Up' : 'Sign In'}</Button>
                    </form>
                  </Form>
                )}

                {settings?.googleAuthEnabled && settings?.emailAuthEnabled && (
                  <div className="relative pt-4">
                    <div className="absolute inset-0 flex items-center pt-4"><span className="w-full border-t" /></div>
                    <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground">Or continue with</span></div>
                  </div>
                )}

                {settings?.googleAuthEnabled && (
                  <Button variant="outline" className="w-full mt-4" onClick={handleGoogleSignIn} disabled={isLoading}>
                    <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 23.4 172.9 61.9l-67.4 64.8C334.6 112.3 293.7 96 248 96 165.7 96 99.8 163.2 99.8 256s65.9 160 148.2 160c85.3 0 128.6-62.3 132.8-96.3h-132.8v-80h243.2c1.2 6.8 2.3 13.7 2.3 21.1z"></path></svg>
                    Sign in with Google
                  </Button>
                )}
              </>
            )}
          </CardContent>
          {settings?.emailAuthEnabled && (
            <CardFooter className="justify-center">
              <Button variant="link" onClick={() => { setIsSignUp(!isSignUp); form.reset(); }}>
                {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
              </Button>
            </CardFooter>
          )}
        </Card>
      </div>

      <AlertDialog open={isForgotPasswordOpen} onOpenChange={setIsForgotPasswordOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Forgot Password?</AlertDialogTitle>
            <AlertDialogDescription>Enter your email. If an account exists, we'll send a reset link.</AlertDialogDescription>
          </AlertDialogHeader>
          <Input type="email" placeholder="name@example.com" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} />
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handlePasswordReset} disabled={isSendingReset}>
              {isSendingReset && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Send Reset Link
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
