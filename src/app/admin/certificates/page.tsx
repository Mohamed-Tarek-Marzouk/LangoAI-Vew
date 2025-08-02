/**
 * @fileOverview Page for managing and previewing completion certificates.
 */
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { CertificateManagerClient } from "@/components/admin/certificates/certificate-manager-client";
import { Button } from "@/components/ui/button";
import { PenSquare } from "lucide-react";
import Link from "next/link";

export default function ManageCertificatesPage() {

    return (
        <div className="space-y-6">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin">Admin</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>Certificate Management</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
            
            <div className="flex justify-between items-start">
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold font-headline">Certificate Management</h1>
                    <p className="text-muted-foreground">
                        View, search, and manage all certificates issued to users.
                    </p>
                </div>
                <Button asChild variant="outline">
                    <Link href="/admin/certificates/design">
                        <PenSquare className="mr-2"/>
                        Edit Design Template
                    </Link>
                </Button>
            </div>
            
            <CertificateManagerClient />
        </div>
    )
}
