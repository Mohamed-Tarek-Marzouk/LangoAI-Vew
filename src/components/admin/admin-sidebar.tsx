/**
 * @fileOverview This component renders the sidebar navigation for the Admin Panel.
 */

'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Book, LayoutDashboard, LogOut, Home, Gamepad2, Coins, Settings, Award, ShieldCheck } from 'lucide-react';
import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';
import { useAuth } from '@/context/user-stats-context';
import { signOutUser } from '@/lib/firebase';
import { Separator } from '../ui/separator';
import { SheetTitle } from '../ui/sheet';

const menuItems = [
  { href: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { href: '/admin/curriculums', icon: Book, label: 'Curriculums' },
  { href: '/admin/challenges', icon: ShieldCheck, label: 'Challenges' },
  { href: '/admin/coins', icon: Coins, label: 'Coins & Rewards' },
  { href: '/admin/certificates', icon: Award, label: 'Certificates' },
  { href: '/admin/settings', icon: Settings, label: 'Settings' },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { isMobile } = useSidebar();

  const isLinkActive = (href: string, exact: boolean = false) => {
    if (exact) {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  return (
    <>
      {isMobile && <SheetTitle className="sr-only">Admin Navigation</SheetTitle>}
      <SidebarHeader>
        <Link href="/admin" className="flex items-center gap-2">
          <Image src="https://i.postimg.cc/L8L14xz3/logo-lango-ai-removed-bg.png" alt="LangoAI Logo" width={32} height={32} />
          <h1 className="font-headline text-2xl font-bold">Admin</h1>
        </Link>
      </SidebarHeader>
      
      <SidebarMenu className="flex-1">
        {menuItems.map((item) => (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              asChild
              isActive={isLinkActive(item.href, item.exact)}
            >
              <Link href={item.href}>
                <item.icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>

      <SidebarFooter>
        <Separator className="my-2" />
        <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton asChild>
                     <Link href="/">
                        <Home className="h-5 w-5" />
                        <span>Back to App</span>
                     </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <SidebarMenuButton onClick={signOutUser}>
                    <LogOut className="h-5 w-5" />
                    <span>Sign Out</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  );
}
