/**
 * @fileOverview Page for navigating to lessons within a unit for game management.
 */
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { getCurriculum, getUnit } from "@/lib/curriculum-service";
import { notFound } from 'next/navigation';
import { LessonListClientForGames } from "@/components/admin/games/lesson-list-client-for-games";

export default async function ManageGameLessonsPage({ params }: { params: { curriculumId: string, unitId: string } }) {
    const curriculum = await getCurriculum(params.curriculumId);
    const unit = await getUnit(params.curriculumId, params.unitId);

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
                        <BreadcrumbPage>{unit.title}</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
            
            <div>
                <h1 className="text-3xl font-bold font-headline">Select a Lesson</h1>
                <p className="text-muted-foreground">
                    Choose a lesson to manage its games.
                </p>
            </div>
            
            <LessonListClientForGames curriculumId={params.curriculumId} unitId={params.unitId} />
        </div>
    )
}
