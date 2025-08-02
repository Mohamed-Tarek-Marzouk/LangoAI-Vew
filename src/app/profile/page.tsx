/**
 * @fileOverview This component renders the user's profile page.
 * It displays user information, statistics (coins, streak),
 * progress in different learning tracks, and inventory items.
 * It also provides functionality for updating the profile picture and deleting the account.
 */

'use client';

import { MainSidebar } from '@/components/layout/main-sidebar';
import { Header } from '@/components/layout/header';
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
} from '@/components/ui/sidebar';
import { useAuth } from '@/context/user-stats-context';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Coins, Flame, Snowflake, Camera, Trash2, Loader2, BookOpen, LucideIcon, HeartPulse, Award, Target, Trophy, Download } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Fragment, useRef, useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { learningTracksData } from '@/lib/learning-tracks';
import { getPublishedCurriculums, getCertificateForUserTrack } from '@/lib/curriculum-service';
import { getCertificateDesign } from '@/lib/certificate-design-service';
import type { Curriculum, UserProfile, Certificate, CertificateDesign } from '@/lib/curriculum/types';
import { CertificatePreview } from '@/components/admin/certificates/certificate-preview';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * A reusable component for displaying a single statistic in a card format.
 */
const StatCard = ({ icon: Icon, title, value, colorClass }: { icon: any, title: string, value: string | number, colorClass: string }) => (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            <Icon className={`h-4 w-4 text-muted-foreground ${colorClass}`} />
        </CardHeader>
        <CardContent>
            <div className={`text-2xl font-bold ${colorClass}`}>{value}</div>
        </CardContent>
    </Card>
);

type DisplayTrack = Curriculum & {
  icon: LucideIcon;
  progress: number;
};

const inventoryItems = [
    { id: 'streakFreezes', icon: Snowflake, name: 'Streak Freeze' },
    { id: 'unitQuizRetakesAvailable', icon: Award, name: 'Unit Quiz Retake' },
    { id: 'levelAssessmentRetakesAvailable', icon: Target, name: 'Level Assessment Retake' },
    { id: 'finalExamRetakesAvailable', icon: Trophy, name: 'Final Exam Retake' },
];

/**
 * The main component for the Profile page.
 */
export default function ProfilePage() {
  const { user, userProfile, loading, uploadProfilePicture, deleteCurrentUserAccount } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [activeTracks, setActiveTracks] = useState<DisplayTrack[]>([]);
  const { toast } = useToast();

  const [certDesign, setCertDesign] = useState<CertificateDesign | null>(null);
  const [certToDownload, setCertToDownload] = useState<Certificate | null>(null);
  const [isDownloading, setIsDownloading] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAndProcessTracks() {
      if (!userProfile?.unlockedCurriculumIds) return;

      try {
        const publishedCurriculums = await getPublishedCurriculums();
        const design = await getCertificateDesign();
        setCertDesign(design);

        const unlockedTracks = publishedCurriculums.filter((curriculum) => 
          userProfile.unlockedCurriculumIds?.includes(curriculum.id)
        );

        const displayTracks = unlockedTracks.map((curriculum) => {
          const staticData = learningTracksData.find(t => t.curriculumId === curriculum.id);
          return {
            ...curriculum,
            icon: staticData?.icon || BookOpen,
            progress: userProfile.trackProgress?.[curriculum.id] || 0,
          };
        });

        setActiveTracks(displayTracks);
      } catch (error) {
        console.error("Failed to fetch learning tracks for profile:", error);
      }
    }

    if (!loading && userProfile) {
      fetchAndProcessTracks();
    }
  }, [userProfile, loading]);

  useEffect(() => {
        if (!certToDownload || !certDesign) return;
        
        const generatePdf = async () => {
            const previewElement = document.getElementById('pdf-preview-container-profile');
            if (!previewElement) return;

            try {
                const canvas = await html2canvas(previewElement, { scale: 2, useCORS: true });
                const imgData = canvas.toDataURL('image/png');
                const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [canvas.width, canvas.height] });
                pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
                const safeUserName = certToDownload.userName ? certToDownload.userName.replace(/\s/g, '_') : 'Certificate';
                pdf.save(`${certDesign.platformName}_Certificate_${safeUserName}.pdf`);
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

    }, [certToDownload, certDesign, toast]);

    const handleDownloadCertificate = useCallback(async (trackId: string) => {
        if (!user) return;
        setIsDownloading(trackId);
        try {
            const certData = await getCertificateForUserTrack(user.uid, trackId);
            if (!certData) {
                toast({ title: "Certificate Not Found", description: "We couldn't find a certificate for this track.", variant: "destructive" });
                setIsDownloading(null);
                return;
            }
            setCertToDownload(certData);
        } catch (err) {
            toast({ title: "Error", description: "Failed to retrieve certificate data.", variant: "destructive" });
            setIsDownloading(null);
        }
    }, [user, toast]);

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      await uploadProfilePicture(file);
    } catch (error) {
      // Toast is handled in the context
    } finally {
      setIsUploading(false);
      if(fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };
  
  if (loading || !user || !userProfile) {
    return (
        <SidebarProvider>
            <Sidebar>
                <MainSidebar />
            </Sidebar>
            <SidebarInset>
                <div className="flex flex-col h-svh">
                    <Header />
                    <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8">
                        <div className="flex items-center space-x-4">
                            <Skeleton className="h-24 w-24 rounded-full" />
                            <div className="space-y-2">
                                <Skeleton className="h-8 w-48" />
                                <Skeleton className="h-4 w-64" />
                            </div>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                            <Skeleton className="h-28" />
                            <Skeleton className="h-28" />
                        </div>
                        <div className="grid gap-6 md:grid-cols-2">
                          <Skeleton className="h-48" />
                          <Skeleton className="h-48" />
                        </div>
                    </main>
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
  }

  const ownedItems = inventoryItems.filter(item => (userProfile[item.id as keyof UserProfile] as number) > 0);

  return (
    <SidebarProvider>
      <Sidebar>
        <MainSidebar />
      </Sidebar>
      <SidebarInset>
        <div className="flex flex-col h-svh">
          <Header />
          <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8">
            <div style={{ position: 'fixed', left: '-9999px', top: '0', zIndex: -1 }}>
                {certToDownload && certDesign && (
                    <div id="pdf-preview-container-profile" style={{ width: '1100px', height: '850px' }}>
                        <CertificatePreview
                            userName={certToDownload.userName}
                            trackName={certToDownload.trackName}
                            completionDate={new Date(certToDownload.completionDate.seconds * 1000)}
                            certificateId={certToDownload.id}
                            platformName={certDesign.platformName}
                            logoUrl={certDesign.logoUrl}
                        />
                    </div>
                )}
            </div>

            <section className="flex items-center space-x-6">
                <div className="relative group">
                    <Avatar className="h-24 w-24 border-4 border-primary/20">
                        <AvatarImage src={userProfile.photoURL ?? ''} alt={userProfile.name} data-ai-hint="person avatar" />
                        <AvatarFallback className="text-3xl">
                            {userProfile.name?.charAt(0)?.toUpperCase() ?? 'U'}
                        </AvatarFallback>
                    </Avatar>
                    <button 
                        onClick={handleAvatarClick}
                        className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                        aria-label="Change profile picture"
                        disabled={isUploading}
                    >
                        {isUploading ? <Loader2 className="animate-spin" /> : <Camera />}
                    </button>
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        hidden 
                        accept="image/png, image/jpeg"
                        onChange={handleFileChange}
                    />
                </div>
                <div>
                    <h1 className="font-headline text-3xl md:text-4xl font-bold">{userProfile.name}</h1>
                    <p className="text-muted-foreground">{userProfile.email}</p>
                    <p className="text-sm text-muted-foreground mt-1">Profession: {userProfile.profession || 'Not set'}</p>
                </div>
            </section>
            
            <section>
                <div className="grid gap-4 md:grid-cols-2">
                    <StatCard icon={Coins} title="Coins" value={(userProfile.coins ?? 0).toLocaleString()} colorClass="text-[hsl(var(--chart-2))]" />
                    <StatCard icon={Flame} title="Current Streak" value={(userProfile.streak ?? 0).toLocaleString()} colorClass="text-[hsl(var(--chart-1))]" />
                </div>
            </section>
            
            {userProfile.isVerifiedForCertificate && (
                <Card>
                    <CardHeader>
                        <CardTitle>Certificate Details</CardTitle>
                        <CardDescription>This name will appear on all your certificates. It cannot be changed.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="font-semibold text-lg">{userProfile.certificateFullName}</p>
                    </CardContent>
                </Card>
            )}

            <section className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Track Progress</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {activeTracks.length > 0 ? (
                            activeTracks.map(track => {
                                const Icon = track.icon;
                                const isCompleted = track.progress === 100;
                                return (
                                    <Fragment key={track.id}>
                                        <div className="flex items-center gap-4">
                                            <Icon className="h-6 w-6 text-primary" />
                                            <div className="flex-1">
                                                <div className="flex justify-between items-center mb-1">
                                                    <span className="font-medium">{track.title}</span>
                                                    <span className="text-sm font-bold text-primary">{track.progress}%</span>
                                                </div>
                                                <Progress value={track.progress} className="h-2" />
                                            </div>
                                            {isCompleted && (
                                                <Button
                                                    size="icon"
                                                    variant="outline"
                                                    onClick={() => handleDownloadCertificate(track.id)}
                                                    disabled={isDownloading === track.id}
                                                    aria-label={`Download certificate for ${track.title}`}
                                                >
                                                    {isDownloading === track.id ? <Loader2 className="animate-spin" /> : <Download />}
                                                </Button>
                                            )}
                                        </div>
                                    </Fragment>
                                );
                            })
                        ) : (
                          <div className="text-center text-muted-foreground p-4">
                              <p>No learning tracks unlocked. Visit the shop to get started.</p>
                          </div>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Inventory</CardTitle>
                    </CardHeader>
                    <CardContent>
                       {ownedItems.length > 0 ? (
                           <div className="space-y-3">
                               {ownedItems.map(item => {
                                   const count = userProfile[item.id as keyof UserProfile] as number;
                                   const Icon = item.icon;
                                   return (
                                     <div key={item.id} className="flex items-center gap-4 p-3 bg-secondary rounded-lg">
                                       <div className="p-2 bg-primary/10 text-primary rounded-md">
                                           <Icon className="h-6 w-6" />
                                       </div>
                                       <div>
                                           <p className="font-semibold">{item.name}</p>
                                           <p className="text-sm text-muted-foreground">You have {count} {count > 1 ? 'items' : 'item'}.</p>
                                       </div>
                                   </div>
                                  )
                               })}
                           </div>
                       ) : (
                           <div className="flex items-center justify-center h-full text-muted-foreground text-center py-10">
                               <p>Your inventory is empty. Visit the shop to buy items!</p>
                           </div>
                       )}
                    </CardContent>
                </Card>
            </section>

            <section>
              <Card className="border-destructive/50">
                <CardHeader>
                  <CardTitle className="text-destructive">Danger Zone</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Deleting your account is a permanent action and cannot be undone. All your learning progress, stats, and personal data will be removed.
                  </p>
                </CardContent>
                <CardFooter>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive">
                        <Trash2 className="mr-2 h-4 w-4" /> Delete My Account
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently delete your account and remove your data from our servers.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={deleteCurrentUserAccount} className="bg-destructive hover:bg-destructive/90">
                          Delete Account
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </CardFooter>
              </Card>
            </section>

          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
