/**
 * @fileOverview Page for managing games within a single lesson.
 */
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { getCurriculum, getUnit, getLessonBySlug } from "@/lib/curriculum-service";
import { GameListClient } from "@/components/admin/games/game-list-client";
import { notFound } from 'next/navigation';

export default async function ManageLessonGamesPage({ params }: { params: { curriculumId: string, unitId: string, lessonId: string } }) {
    // Note: The lessonId from the URL is actually the lesson's document ID, not the slug.
    // This is for direct lookup. We'll fetch the lesson to display its title.
    const curriculum = await getCurriculum(params.curriculumId);
    const unit = await getUnit(params.curriculumId, params.unitId);
    
    // We need a way to get a lesson by its ID, not slug. Let's assume a function exists or we adapt.
    // For now, let's just use the IDs for navigation and titles.
    // A function `getLessonById` would be ideal.
    // Let's assume we can't get the lesson title easily without a new service function.
    // We'll just show the Lesson ID for now. A future improvement could be `getLessonById`.
    
    if (!curriculum || !unit) {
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
                        <BreadcrumbLink href={`/admin/games/${curriculum.id}`}>{curriculum.title}</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                         <BreadcrumbLink href={`/admin/games/${curriculum.id}/units/${unit.id}`}>{unit.title}</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>Lesson Games</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
            
            <div>
                <h1 className="text-3xl font-bold font-headline">Manage Games</h1>
                <p className="text-muted-foreground">
                    Add, edit, and manage games for this lesson.
                </p>
            </div>
            
            <GameListClient curriculumId={params.curriculumId} unitId={params.unitId} lessonId={params.lessonId} />
        </div>
    )
}
