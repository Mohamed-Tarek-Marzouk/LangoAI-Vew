/**
 * @fileOverview This component renders a page prompting the user to verify their email address.
 * It provides options to resend the verification email or to sign out.
 */

'use client';

import { useState } from 'react';
import { useAuth } from '@/context/user-stats-context';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card';
import { sendEmailVerification } from 'firebase/auth';
import { auth, signOutUser } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { MailCheck, Loader2 } from 'lucide-react';

export default function VerifyEmailPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [isSending, setIsSending] = useState(false);

  /**
   * Handles the action of resending the verification email to the user.
   */
  const handleResendVerification = async () => {
    if (!user) return;
    setIsSending(true);
    try {
      await sendEmailVerification(user);
      toast({
        title: 'Verification Email Sent',
        description: 'A new verification link has been sent to your email address.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to send verification email. Please try again later.',
        variant: 'destructive',
      });
    } finally {
      setIsSending(false);
    }
  };

  /**
   * Handles signing the user out and redirecting them to the login page.
   */
  const handleSignOut = async () => {
    await signOutUser();
    router.push('/login');
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="mx-auto bg-primary/10 text-primary p-3 rounded-full w-fit mb-4">
            <MailCheck className="h-8 w-8" />
          </div>
          <CardTitle className="font-headline text-2xl">Verify Your Email</CardTitle>
          <CardDescription>
            A verification link has been sent to <strong>{user?.email ?? 'your email'}</strong>.
            Please check your inbox to continue.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Didn't receive the email? Check your spam folder or click below to resend the link.
          </p>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button onClick={handleResendVerification} className="w-full" disabled={isSending}>
            {isSending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Resend Verification Email
          </Button>
          <Button variant="outline" onClick={handleSignOut} className="w-full">
            Sign Out & Return to Login
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
