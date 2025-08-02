/**
 * @fileOverview This component renders the dashboard for the Coins & Rewards section.
 * It provides links to the rewards configuration and shop management pages.
 */
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Coins, ShoppingCart } from 'lucide-react';
import Link from 'next/link';

const economySections = [
    {
        href: '/admin/coins/rewards',
        icon: Coins,
        title: 'Reward Settings',
        description: 'Control how many coins users earn for completing actions.'
    },
    {
        href: '/admin/coins/shop',
        icon: ShoppingCart,
        title: 'Shop Manager',
        description: 'Add, edit, and manage items available in the in-app shop.'
    }
];

export default function CoinsDashboardPage() {
  return (
    <div className="space-y-8">
        <Breadcrumb>
            <BreadcrumbList>
                <BreadcrumbItem>
                    <BreadcrumbLink href="/admin">Admin</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                    <BreadcrumbPage>Coins & Rewards</BreadcrumbPage>
                </BreadcrumbItem>
            </BreadcrumbList>
        </Breadcrumb>
        <div>
            <h1 className="text-3xl font-bold font-headline">Coins & Rewards</h1>
            <p className="text-muted-foreground">
                Manage all aspects of the in-app economy from here.
            </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {economySections.map(section => (
                <Link key={section.title} href={section.href}>
                    <Card className="h-full transition-all hover:border-primary/50 hover:shadow-lg">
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
