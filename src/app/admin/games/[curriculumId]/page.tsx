/**
 * @fileOverview Page for navigating to units within a curriculum for game management.
 */
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { getCurriculum } from "@/lib/curriculum-service";
import { notFound } from 'next/navigation';
import { UnitListClientForGames } from "@/components/admin/games/unit-list-client-for-games";

export default async function ManageGameUnitsPage({ params }: { params: { curriculumId: string } }) {
    const curriculum = await getCurriculum(params.curriculumId);

    if (!curriculum) {
        notFound();
    }

    return (
        <div className="space-y-6">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin">Admin</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                     <BreadcrumbItem>
                        <BreadcrumbLink href="/admin/games">Games</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>{curriculum.title}</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
            
            <div>
                <h1 className="text-3xl font-bold font-headline">Select a Unit</h1>
                <p className="text-muted-foreground">
                    Choose a unit to manage its associated games.
                </p>
            </div>
            
            <UnitListClientForGames curriculumId={params.curriculumId} />
        </div>
    )
}
