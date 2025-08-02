/**
 * @fileOverview This layout protects all routes within the /admin path.
 * It checks if the logged-in user has the 'isAdmin' flag in their profile.
 * If not, it redirects them to the login page.
 */

'use client';

import { useAuth } from '@/context/user-stats-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import { AdminSidebar } from '@/components/admin/admin-sidebar';
import { AdminHeader } from '@/components/admin/admin-header';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { userProfile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // We shouldn't do anything while the auth state is loading.
    // Once loading is false, we can check for the admin status.
    if (!loading && !userProfile?.isAdmin) {
      // Using replace so the user can't click "back" to the admin page.
      router.replace('/login');
    }
  }, [loading, userProfile, router]);


  // While loading, or if the user is not an admin (and will be redirected),
  // show a loading spinner. This prevents non-admins from seeing the layout.
  if (loading || !userProfile?.isAdmin) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  // If the user is an admin, render the admin layout.
  return (
    <SidebarProvider>
      <Sidebar>
        <AdminSidebar />
      </Sidebar>
      <SidebarInset>
        <div className="flex flex-col h-svh">
            <AdminHeader />
            <main className="flex-1 overflow-y-auto bg-muted/40 p-4 md:p-8">
                {children}
            </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
