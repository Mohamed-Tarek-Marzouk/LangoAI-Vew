/**
 * @fileOverview A client component that displays a preview of the certificate.
 * It is now fully dynamic based on props passed to it.
 */
'use client';

import QRCode from 'qrcode.react';
import Image from 'next/image';

type CertificatePreviewProps = {
    userName: string;
    trackName: string;
    completionDate: Date;
    certificateId: string;
    platformName?: string;
    logoUrl?: string | null;
};

export function CertificatePreview({
    userName,
    trackName,
    completionDate,
    certificateId,
    platformName = "LangoAI",
    logoUrl,
}: CertificatePreviewProps) {
    const formattedDate = completionDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

    const verificationUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/verify/${certificateId}`;

    return (
        <div className="aspect-[11/8.5] w-full bg-white border-4 border-primary/20 shadow-2xl rounded-lg p-8 flex flex-col font-serif text-gray-800">
            {/* Header */}
            <div className="flex items-center justify-between border-b-2 border-accent pb-4">
                <div className="flex items-center gap-3">
                    {logoUrl ? (
                        <Image src={logoUrl} alt={platformName} width={48} height={48} className="h-12 w-12 object-contain" />
                    ) : (
                       <div className="h-12 w-12 bg-muted rounded-md" />
                    )}
                    <div>
                        <h1 className="font-headline text-3xl font-bold text-primary">{platformName}</h1>
                        <p className="text-sm text-muted-foreground">Language Learning Platform</p>
                    </div>
                </div>
                <div className="text-right">
                    <p className="font-bold text-lg">Certificate of Completion</p>
                    <p className="text-xs text-muted-foreground">Date Issued: {formattedDate}</p>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-grow flex flex-col items-center justify-center text-center my-8">
                <p className="text-lg">This certifies that</p>
                <h2 className="font-headline text-5xl font-bold text-primary my-4">{userName}</h2>
                <p className="text-lg">has successfully completed the</p>
                <p className="text-2xl font-semibold mt-2">"{trackName}"</p>
                <p className="text-lg">learning track.</p>
            </div>

            {/* Footer */}
            <div className="flex items-end justify-between pt-4 border-t-2 border-accent">
                <div>
                    {/* Placeholder for signature */}
                </div>
                <div className="flex flex-col items-center gap-2">
                    <div className="p-1 bg-white border">
                        <QRCode value={verificationUrl} size={80} level="M" />
                    </div>
                    <p className="text-xs font-mono tracking-widest">{certificateId}</p>
                </div>
            </div>
        </div>
    );
}
