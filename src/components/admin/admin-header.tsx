/**
 * @fileOverview This component renders the header specific to the Admin Panel.
 * It includes a trigger for the mobile sidebar and a user menu.
 */

'use client';

import { SidebarTrigger } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LogOut, User as UserIcon } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useIsMobile } from '@/hooks/use-mobile';
import { useAuth } from '@/context/user-stats-context';
import { signOutUser } from '@/lib/firebase';
import { Skeleton } from '../ui/skeleton';
import { useRouter } from 'next/navigation';

export function AdminHeader() {
  const isMobile = useIsMobile();
  const { user, loading } = useAuth();
  const router = useRouter();

  return (
    <header className="flex items-center justify-between p-4 border-b bg-card sticky top-0 z-10">
      <div className="flex items-center gap-2">
        {isMobile && <SidebarTrigger />}
      </div>
      <div className="flex items-center gap-2 md:gap-4">
        {loading ? (
          <Skeleton className="h-9 w-9 rounded-full" />
        ) : user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Avatar className="h-9 w-9 cursor-pointer">
                <AvatarImage
                  src={user.photoURL ?? ''}
                  alt={user.displayName ?? 'User'}
                  data-ai-hint="person avatar"
                />
                <AvatarFallback>
                  {user.displayName?.charAt(0)?.toUpperCase() ?? 'A'}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                Admin Account
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push('/profile')}>
                <UserIcon className="mr-2" />
                View Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={signOutUser}>
                <LogOut className="mr-2" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button asChild>
            <Link href="/login">Login</Link>
          </Button>
        )}
      </div>
    </header>
  );
}
