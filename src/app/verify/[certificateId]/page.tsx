/**
 * @fileOverview Public page for verifying the authenticity of a certificate.
 */
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { getCertificateById } from '@/lib/curriculum-service';
import type { Certificate } from '@/lib/curriculum/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { CheckCircle, XCircle } from 'lucide-react';

export default function VerifyCertificatePage() {
    const params = useParams();
    const certificateId = params.certificateId as string;

    const [certificate, setCertificate] = useState<Certificate | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!certificateId) {
            setError("No certificate ID provided.");
            setIsLoading(false);
            return;
        }

        const fetchCertificate = async () => {
            try {
                const certData = await getCertificateById(certificateId);
                if (certData) {
                    if (certData.status === 'revoked') {
                        setError("This certificate has been revoked by the administrator and is no longer valid.");
                    } else {
                        setCertificate(certData);
                    }
                } else {
                    setError("This certificate is not valid or could not be found.");
                }
            } catch (err) {
                console.error("Error fetching certificate:", err);
                setError("An error occurred while trying to verify the certificate.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchCertificate();
    }, [certificateId]);

    return (
        <main className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-24 bg-muted/40">
            <Card className="w-full max-w-lg shadow-lg">
                <CardHeader className="text-center items-center">
                     <Image src="https://i.postimg.cc/L8L14xz3/logo-lango-ai-removed-bg.png" alt="LangoAI Logo" width={40} height={40} className="mb-2" />
                    <CardTitle className="font-headline text-2xl">Certificate Verification</CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="space-y-4">
                            <Skeleton className="h-6 w-3/4 mx-auto" />
                            <Skeleton className="h-4 w-1/2 mx-auto" />
                            <Skeleton className="h-4 w-1/2 mx-auto" />
                            <Skeleton className="h-4 w-1/3 mx-auto" />
                        </div>
                    ) : error ? (
                        <div className="flex flex-col items-center justify-center text-center p-4 border-2 border-destructive bg-destructive/10 text-destructive rounded-lg">
                            <XCircle className="h-12 w-12 mb-2" />
                            <h3 className="font-bold">Verification Failed</h3>
                            <p>{error}</p>
                        </div>
                    ) : certificate ? (
                        <div className="flex flex-col items-center justify-center text-center p-4 border-2 border-success bg-success/10 text-success-foreground rounded-lg">
                             <CheckCircle className="h-12 w-12 mb-2 text-success" />
                            <h3 className="font-bold text-lg">Certificate is Valid</h3>
                            <div className="mt-4 space-y-2 text-foreground">
                                <p><span className="font-semibold">Issued to:</span> {certificate.userName}</p>
                                <p><span className="font-semibold">Track:</span> {certificate.trackName}</p>
                                <p><span className="font-semibold">Completion Date:</span> {new Date(certificate.completionDate.seconds * 1000).toLocaleDateString()}</p>
                                <p className="font-mono text-xs text-muted-foreground pt-2">ID: {certificate.id}</p>
                            </div>
                        </div>
                    ) : null}
                </CardContent>
            </Card>
        </main>
    );
}
