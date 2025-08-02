/**
 * @fileOverview Page for managing all curriculums.
 * Allows admins to see a list of all existing curriculums and add new ones.
 */

import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { CurriculumListClient } from "@/components/admin/curriculum-list-client";

export default function ManageCurriculumsPage() {
    return (
        <div className="space-y-6">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin">Admin</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>Curriculums</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
            
            <div>
                <h1 className="text-3xl font-bold font-headline">Manage Curriculums</h1>
                <p className="text-muted-foreground">
                    Create, edit, and publish learning tracks for different professions.
                </p>
            </div>
            
            <CurriculumListClient />

        </div>
    )
}
