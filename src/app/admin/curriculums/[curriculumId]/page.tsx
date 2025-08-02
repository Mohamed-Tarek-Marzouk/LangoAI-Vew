/**
 * @fileOverview Page for managing a single curriculum, including its units and level assessments.
 */
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { getCurriculum } from "@/lib/curriculum-service";
import { UnitListClient } from "@/components/admin/unit-list-client";
import { notFound } from 'next/navigation';
import { LevelAssessmentListClient } from "@/components/admin/level-assessment-list-client";
import { Separator } from "@/components/ui/separator";
import { FinalExamClient } from "@/components/admin/final-exam-client";

export default async function ManageCurriculumDetailPage({ params }: { params: { curriculumId: string } }) {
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
                        <BreadcrumbLink href="/admin/curriculums">Curriculums</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>{curriculum.title}</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
            
            <div>
                <h1 className="text-3xl font-bold font-headline">Manage {curriculum.title}</h1>
                <p className="text-muted-foreground">
                    Add, edit, and manage units, lessons, and assessments for this curriculum.
                </p>
            </div>

            <UnitListClient curriculumId={params.curriculumId} />
            
            <Separator className="my-8" />

            <LevelAssessmentListClient curriculumId={params.curriculumId} />
            
            <Separator className="my-8" />

            <FinalExamClient 
              curriculumId={curriculum.id}
              curriculumTitle={curriculum.title}
              finalExam={curriculum.finalExam}
              passPercentage={curriculum.finalExamPassPercentage}
            />

        </div>
    )
}
