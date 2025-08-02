/**
 * @fileOverview Page for managing lessons within a single unit.
 */
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { getCurriculum, getUnit } from "@/lib/curriculum-service";
import { LessonListClient } from "@/components/admin/lesson-list-client";
import { notFound } from 'next/navigation';
import { Separator } from "@/components/ui/separator";
import { UnitQuizManagerClient } from "@/components/admin/unit-quiz-manager-client";

export default async function ManageLessonsPage({ params }: { params: { curriculumId: string, unitId: string } }) {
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
                        <BreadcrumbLink href="/admin/curriculums">Curriculums</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbLink href={`/admin/curriculums/${curriculum.id}`}>{curriculum.title}</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>{unit.title}</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
            
            <div>
                <h1 className="text-3xl font-bold font-headline">Manage Lessons for {unit.title}</h1>
                <p className="text-muted-foreground">
                    Add, edit, and manage lessons within this unit.
                </p>
            </div>
            
            <LessonListClient curriculumId={params.curriculumId} unitId={params.unitId} />

            <Separator className="my-8" />
            
            <UnitQuizManagerClient curriculumId={params.curriculumId} unitId={params.unitId} />
        </div>
    )
}
