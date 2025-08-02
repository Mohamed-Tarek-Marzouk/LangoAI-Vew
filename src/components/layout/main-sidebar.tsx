/**
 * @fileOverview This component renders the main sidebar navigation for the application.
 * It includes links to the primary sections of the app and displays user
 * information and a sign-out button at the bottom.
 */

'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Book, Coins, Gamepad2, LogOut, Shield, User as UserIcon, Wrench } from 'lucide-react';
import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/context/user-stats-context';
import { signOutUser } from '@/lib/firebase';
import { Button } from '../ui/button';
import { SheetTitle } from '../ui/sheet';

// Defines the navigation items to be displayed in the sidebar.
const menuItems = [
  { href: '/', icon: Book, label: 'Learn' },
  { href: '/challenges', icon: Shield, label: 'Challenges' },
  { href: '/games', icon: Gamepad2, label: 'Games' },
  { href: '/shop', icon: Coins, label: 'Shop' },
  { href: '/profile', icon: UserIcon, label: 'Profile' },
];

const adminMenuItems = [
    { href: '/admin', icon: Wrench, label: 'Admin Panel'}
]

/**
 * The main sidebar component.
 */
export function MainSidebar() {
  const pathname = usePathname();
  const { user, userProfile } = useAuth();
  const { isMobile } = useSidebar();

  return (
    <>
      {isMobile && <SheetTitle className="sr-only">Main Navigation</SheetTitle>}
      {/* Sidebar Header with App Logo and Name */}
      <SidebarHeader>
        <Link href="/" className="flex items-center gap-2">
          <Image src="https://i.postimg.cc/L8L14xz3/logo-lango-ai-removed-bg.png" alt="LangoAI Logo" width={32} height={32} />
          <h1 className="font-headline text-2xl font-bold">LangoAI</h1>
        </Link>
      </SidebarHeader>
      
      {/* Main Navigation Menu */}
      <SidebarMenu className="flex-1">
        {menuItems.map((item) => (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              asChild
              // The button is active if its href matches the current page's pathname.
              isActive={pathname === item.href}
            >
              <Link href={item.href}>
                <item.icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
         {userProfile?.isAdmin && (
            <>
                <Separator className="my-2" />
                {adminMenuItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                    asChild
                    isActive={pathname.startsWith(item.href)}
                    >
                    <Link href={item.href}>
                        <item.icon className="h-5 w-5" />
                        <span>{item.label}</span>
                    </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                ))}
            </>
        )}
      </SidebarMenu>

      {/* Sidebar Footer with User Info or Login Button */}
      <SidebarFooter>
        <Separator className="my-2" />
        {user && userProfile ? (
          // If the user is logged in, display their avatar, name, and a sign-out button.
          <div className="flex items-center gap-3 p-2">
            <Avatar>
              <AvatarImage
                src={user.photoURL ?? 'https://placehold.co/100x100.png'}
                alt={user.displayName ?? 'User'}
                data-ai-hint="person avatar"
              />
              <AvatarFallback>{user.displayName?.charAt(0)?.toUpperCase() ?? 'U'}</AvatarFallback>
            </Avatar>
            <div className='flex-1'>
              <p className="font-semibold truncate">{user.displayName}</p>
              {/* This is a placeholder for a user role, e.g., Pro, Free, etc. */}
              <p className="text-sm text-muted-foreground">Pro Member</p>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={signOutUser} title="Sign Out">
                <LogOut className='h-4 w-4' />
            </Button>
          </div>
        ) : (
          // If no user is logged in, show a prominent Login button.
          <div className="p-2">
            <Button asChild className="w-full">
              <Link href="/login">Login</Link>
            </Button>
          </div>
        )}
      </SidebarFooter>
    </>
  );
}
