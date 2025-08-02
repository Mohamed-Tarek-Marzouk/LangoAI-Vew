/**
 * @fileOverview Page for managing all challenges.
 */
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { ChallengesManagerClient } from "@/components/admin/challenges-manager-client";

export default function ManageChallengesPage() {
    return (
        <div className="space-y-6">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin">Admin</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>Challenges</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
            
            <div>
                <h1 className="text-3xl font-bold font-headline">Challenge Management</h1>
                <p className="text-muted-foreground">
                    Create, edit, and manage all challenges available to users.
                </p>
            </div>
            
            <ChallengesManagerClient />
        </div>
    )
}
