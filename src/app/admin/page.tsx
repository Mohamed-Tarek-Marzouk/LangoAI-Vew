/**
 * @fileOverview This component renders the main dashboard for the Admin Panel.
 * It provides quick links to the various management sections of the application.
 */

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, DraftingCompass, ShieldCheck, Coins, Gamepad2, Settings, Award } from 'lucide-react';
import Link from 'next/link';

const adminSections = [
    {
        href: '/admin/curriculums',
        icon: BookOpen,
        title: 'Curriculum Management',
        description: 'Manage learning tracks, units, and lessons.'
    },
    {
        href: '/admin/challenges',
        icon: ShieldCheck,
        title: 'Challenge Management',
        description: 'Create and manage daily and weekly challenges for users.',
    },
    {
        href: '/admin/coins',
        icon: Coins,
        title: 'Coins & Rewards',
        description: 'Control coin rewards and manage items in the shop.'
    },
     {
        href: '/admin/certificates',
        icon: Award,
        title: 'Certificate Management',
        description: 'Design and manage completion certificates.'
    },
     {
        href: '/admin/settings',
        icon: Settings,
        title: 'System Settings',
        description: 'Manage global settings like AI mode and feature toggles.'
    },
    {
        href: '#', // Placeholder for future implementation
        icon: DraftingCompass,
        title: 'Challenge Editor (Advanced)',
        description: 'Create and manage daily and weekly challenges for users.',
        disabled: true,
    },
]

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Manage all aspects of the LangoAI application from here.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {adminSections.map(section => (
            <Link key={section.title} href={section.disabled ? '#' : section.href} aria-disabled={section.disabled}>
                <Card className={`h-full transition-all hover:border-primary/50 hover:shadow-lg ${section.disabled ? 'bg-muted/50 cursor-not-allowed opacity-60' : ''}`}>
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                        <div className="p-3 rounded-lg bg-primary/10 text-primary">
                            <section.icon className="h-6 w-6" />
                        </div>
                        <CardTitle className="font-headline text-xl">{section.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">{section.description}</p>
                    </CardContent>
                </Card>
            </Link>
        ))}
      </div>
    </div>
  );
}
