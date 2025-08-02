/**
 * @fileOverview Page for editing the certificate design template.
 */
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { CertificateDesignClient } from "@/components/admin/certificates/certificate-design-client";

export default function EditCertificateDesignPage() {

    return (
        <div className="space-y-6">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin">Admin</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin/certificates">Certificate Management</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>Design Template</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
            
            <div className="space-y-2">
                <h1 className="text-3xl font-bold font-headline">Certificate Design</h1>
                <p className="text-muted-foreground">
                    Customize the look and feel of the completion certificates.
                </p>
            </div>
            
            <CertificateDesignClient />
        </div>
    )
}
