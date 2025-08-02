/**
 * @fileOverview Top-level page for game management.
 * Allows admins to select a curriculum to start managing games.
 */

import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { CurriculumListClientForGames } from "@/components/admin/games/curriculum-list-client-for-games";

export default function ManageGamesPage() {
    return (
        <div className="space-y-6">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin">Admin</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>Games</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
            
            <div>
                <h1 className="text-3xl font-bold font-headline">Manage Games</h1>
                <p className="text-muted-foreground">
                    Select a curriculum to begin adding or editing games for its lessons.
                </p>
            </div>
            
            <CurriculumListClientForGames />
        </div>
    )
}
