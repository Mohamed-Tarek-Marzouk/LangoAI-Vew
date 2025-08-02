/**
 * @fileOverview Page for managing global system settings.
 */
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { SystemSettingsClient } from "@/components/admin/system-settings-client";

export default function ManageSystemSettingsPage() {
    return (
        <div className="space-y-6">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin">Admin</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>System Settings</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
            
            <div>
                <h1 className="text-3xl font-bold font-headline">Manage System Settings</h1>
                <p className="text-muted-foreground">
                    Control global features and modes for the entire application.
                </p>
            </div>
            
            <SystemSettingsClient />
        </div>
    )
}
