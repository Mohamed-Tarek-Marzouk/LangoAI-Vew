/**
 * @fileOverview A client component for managing all issued certificates.
 */
'use client';

import { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, Search, MoreHorizontal, CheckCircle, XCircle, PlusCircle, Download, Trash2, Edit } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getCertificates, updateCertificate, createCertificate, getCertificateById, deleteCertificate } from '@/lib/curriculum-service';
import type { Certificate } from '@/lib/curriculum/types';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from '@/components/ui/badge';
import { AddManualCertificateDialog } from './add-manual-certificate-dialog';
import { CertificatePreview } from './certificate-preview';
import { getCertificateDesign, type CertificateDesign } from '@/lib/certificate-design-service';
import { EditManualCertificateDialog } from './edit-manual-certificate-dialog';

export function CertificateManagerClient() {
    const [certificates, setCertificates] = useState<Certificate[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isDownloading, setIsDownloading] = useState<string | null>(null);
    const [certToDownload, setCertToDownload] = useState<Certificate | null>(null);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
    const [design, setDesign] = useState<CertificateDesign | null>(null);

    const { toast } = useToast();

    const fetchCertificatesAndDesign = useCallback(async () => {
        setIsLoading(true);
        try {
            const [certData, designData] = await Promise.all([
                getCertificates(),
                getCertificateDesign()
            ]);
            setCertificates(certData);
            setDesign(designData);
        } catch (error) {
            console.error("Failed to fetch data:", error);
            toast({ title: "Error", description: "Could not fetch certificates or design settings.", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        fetchCertificatesAndDesign();
    }, [fetchCertificatesAndDesign]);
    
    // This effect handles the PDF generation when `certToDownload` state changes
    useEffect(() => {
        if (!certToDownload || !design) return;
        
        const generatePdf = async () => {
            const previewElement = document.getElementById('pdf-preview-container');
            if (!previewElement) return;

            try {
                const canvas = await html2canvas(previewElement, { scale: 2, useCORS: true });
                const imgData = canvas.toDataURL('image/png');
                const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [canvas.width, canvas.height] });
                pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
                const safeUserName = certToDownload.userName ? certToDownload.userName.replace(/\s/g, '_') : 'Certificate';
                pdf.save(`${design.platformName}_Certificate_${safeUserName}.pdf`);
            } catch (error) {
                console.error("Failed to generate PDF:", error);
                toast({ title: "PDF Error", description: "Could not generate the PDF file.", variant: "destructive" });
            } finally {
                setIsDownloading(null);
                setCertToDownload(null);
            }
        };

        // Use a short timeout to ensure the preview component has rendered with the new data
        setTimeout(generatePdf, 100);

    }, [certToDownload, design, toast]);

    const handleDownloadPdf = (cert: Certificate) => {
        setIsDownloading(cert.id);
        setCertToDownload(cert);
    };

    const handleToggleStatus = async (cert: Certificate) => {
        const newStatus = cert.status === 'active' ? 'revoked' : 'active';
        try {
            await updateCertificate(cert.id, { status: newStatus });
            toast({ title: "Success", description: `Certificate status updated to ${newStatus}.` });
            fetchCertificatesAndDesign();
        } catch (error) {
            console.error("Failed to update status:", error);
            toast({ title: "Error", description: "Could not update certificate status.", variant: "destructive" });
        }
    };
    
    const openDeleteDialog = (cert: Certificate) => {
        setSelectedCertificate(cert);
        setIsDeleteDialogOpen(true);
    };
    
    const openEditDialog = (cert: Certificate) => {
        setSelectedCertificate(cert);
        setIsEditDialogOpen(true);
    };

    const handleEditCertificate = async (data: { userName: string, trackName: string }) => {
        if (!selectedCertificate) return;
        try {
            await updateCertificate(selectedCertificate.id, data);
            toast({ title: "Success", description: "Certificate has been updated." });
            fetchCertificatesAndDesign();
        } catch (error) {
             console.error("Failed to edit certificate:", error);
            toast({ title: "Error", description: "Could not edit the certificate.", variant: "destructive" });
        }
    };

    const handleDelete = async () => {
        if (!selectedCertificate) return;
        try {
            await deleteCertificate(selectedCertificate.id);
            toast({ title: "Success", description: `Certificate for "${selectedCertificate.userName}" has been deleted.` });
            fetchCertificatesAndDesign();
            setIsDeleteDialogOpen(false);
            setSelectedCertificate(null);
        } catch (error) {
             console.error("Failed to delete certificate:", error);
            toast({ title: "Error", description: "Could not delete the certificate.", variant: "destructive" });
        }
    };

    const handleAddManualCertificate = async (data: { userName: string, trackName: string }) => {
        try {
            const newCertId = await createCertificate('manual-entry', data.userName, 'manual-track', data.trackName);
            toast({ title: "Success", description: "Manual certificate has been created." });
            
            const newCert = await getCertificateById(newCertId);
            if (newCert) {
               handleDownloadPdf(newCert);
            }
            
            await fetchCertificatesAndDesign();

        } catch (error) {
            console.error("Failed to create manual certificate:", error);
            toast({ title: "Error", description: "Could not create manual certificate.", variant: "destructive" });
        }
    };

    const filteredCertificates = useMemo(() => {
        if (!searchTerm) return certificates;
        return certificates.filter(cert =>
            cert.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            cert.trackName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            cert.id.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm, certificates]);

    return (
        <>
            <div style={{ position: 'fixed', left: '-9999px', top: '0', zIndex: -1 }}>
                {certToDownload && design && (
                    <div id="pdf-preview-container" style={{ width: '1100px', height: '850px' }}>
                        <CertificatePreview
                            userName={certToDownload.userName}
                            trackName={certToDownload.trackName}
                            completionDate={new Date(certToDownload.completionDate.seconds * 1000)}
                            certificateId={certToDownload.id}
                            platformName={design.platformName}
                            logoUrl={design.logoUrl}
                        />
                    </div>
                )}
            </div>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Issued Certificates</CardTitle>
                        <CardDescription>A list of all completion certificates issued to users.</CardDescription>
                    </div>
                     <Button onClick={() => setIsAddDialogOpen(true)}>
                        <PlusCircle className="mr-2"/>
                        Add Manual Certificate
                    </Button>
                </CardHeader>
                <CardContent>
                    <div className="relative mb-4">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by user, track, or ID..."
                            className="pl-8"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    {isLoading ? (
                        <div className="flex justify-center items-center h-48">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>User</TableHead>
                                    <TableHead>Track</TableHead>
                                    <TableHead>Issued On</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredCertificates.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center h-24">
                                            No certificates found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredCertificates.map(cert => (
                                        <TableRow key={cert.id}>
                                            <TableCell className="font-medium">{cert.userName}</TableCell>
                                            <TableCell>{cert.trackName}</TableCell>
                                            <TableCell>{new Date(cert.completionDate.seconds * 1000).toLocaleDateString()}</TableCell>
                                            <TableCell>
                                                <Badge variant={cert.status === 'active' ? 'default' : 'destructive'} className={cert.status === 'active' ? 'bg-success hover:bg-success/90' : ''}>
                                                    {cert.status === 'active' ? 'Active' : 'Revoked'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent>
                                                        <DropdownMenuItem onClick={() => handleDownloadPdf(cert)} disabled={isDownloading === cert.id}>
                                                             {isDownloading === cert.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Download className="mr-2 h-4 w-4"/>}
                                                             Download PDF
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => openEditDialog(cert)}>
                                                            <Edit className="mr-2 h-4 w-4" /> Edit
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => handleToggleStatus(cert)}>
                                                            {cert.status === 'active' ? <XCircle className="mr-2 h-4 w-4 text-destructive" /> : <CheckCircle className="mr-2 h-4 w-4 text-success" />}
                                                            {cert.status === 'active' ? 'Revoke' : 'Activate'}
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem onClick={() => openDeleteDialog(cert)} className="text-destructive">
                                                            <Trash2 className="mr-2 h-4 w-4" />
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
            <AddManualCertificateDialog
                isOpen={isAddDialogOpen}
                onOpenChange={setIsAddDialogOpen}
                onAdd={handleAddManualCertificate}
            />
            <EditManualCertificateDialog
                isOpen={isEditDialogOpen}
                onOpenChange={setIsEditDialogOpen}
                onEdit={handleEditCertificate}
                certificate={selectedCertificate}
            />
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the certificate for "{selectedCertificate?.userName}".
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
                        Delete
                    </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
