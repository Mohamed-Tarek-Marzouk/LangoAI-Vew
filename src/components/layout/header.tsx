/**
 * @fileOverview This component renders the main application header.
 * It includes the app logo, navigation triggers for mobile, user stats
 * (streak, XP, coins), and a user profile dropdown menu for account
 * actions like viewing the profile or signing out.
 */

'use client';

import { SidebarTrigger } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Flame, Coins, Bell, LogOut, User as UserIcon } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useIsMobile } from '@/hooks/use-mobile';
import Link from 'next/link';
import { useAuth } from '@/context/user-stats-context';
import { signOutUser } from '@/lib/firebase';
import { Skeleton } from '../ui/skeleton';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

/**
 * The main header component for the application.
 * It is sticky and provides key navigation and user information.
 */
export function Header() {
  const isMobile = useIsMobile();
  const { user, userProfile, loading } = useAuth();
  const router = useRouter();

  // Extract user stats from the profile, with fallbacks for when data is loading.
  const streak = userProfile?.streak ?? 0;
  const coins = userProfile?.coins ?? 0;

  return (
    <header className="flex items-center justify-between p-4 border-b bg-card/80 backdrop-blur-sm sticky top-0 z-10">
      <div className="flex items-center gap-2">
        {/* On mobile, show a trigger to open the sidebar. */}
        {isMobile && <SidebarTrigger />}
        {/* App Logo and Name */}
        <Link href="/" className="flex items-center gap-2">
          <Image src="https://i.postimg.cc/L8L14xz3/logo-lango-ai-removed-bg.png" alt="LangoAI Logo" width={24} height={24} className="hidden md:block" />
          <h1 className="font-headline text-xl font-bold hidden md:block">
            LangoAI
          </h1>
        </Link>
      </div>
      <div className="flex items-center gap-2 md:gap-4">
        {/* Display user stats if the user is logged in and the profile is loaded. */}
        {user && userProfile && (
          <div className="flex items-center gap-2 md:gap-4 bg-secondary/50 p-2 rounded-lg">
            <div
              className="flex items-center gap-1 text-[hsl(var(--chart-1))]"
              title="Streak"
            >
              <Flame size={20} />
              <span className="font-bold text-sm text-foreground">{streak}</span>
            </div>
            <div
              className="flex items-center gap-1 text-[hsl(var(--chart-2))]"
              title="Coins"
            >
              <Coins size={20} />
              <span className="font-bold text-sm text-foreground">
                {coins.toLocaleString()}
              </span>
            </div>
          </div>
        )}
        {/* Notification bell (placeholder functionality) */}
        <Button variant="ghost" size="icon" aria-label="Notifications">
          <Bell />
        </Button>
        {/* User Avatar and Dropdown Menu */}
        {loading ? (
          // Show a skeleton loader for the avatar while authenticating.
          <Skeleton className="h-9 w-9 rounded-full" />
        ) : user ? (
          // If the user is logged in, show the avatar with a dropdown menu.
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Avatar className="h-9 w-9 cursor-pointer">
                <AvatarImage
                  src={user.photoURL ?? 'https://placehold.co/100x100.png'}
                  alt={user.displayName ?? 'User'}
                  data-ai-hint="person avatar"
                />
                <AvatarFallback>
                  {user.displayName?.charAt(0)?.toUpperCase() ?? 'U'}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                {user.displayName ?? 'My Account'}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push('/profile')}>
                <UserIcon className="mr-2" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={signOutUser}>
                <LogOut className="mr-2" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          // If no user is logged in, show a login button.
          <Button asChild>
            <Link href="/login">Login</Link>
          </Button>
        )}
      </div>
    </header>
  );
}
