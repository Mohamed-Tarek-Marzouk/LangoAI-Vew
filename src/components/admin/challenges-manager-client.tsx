/**
 * @fileOverview Client component to manage all challenges in the system.
 */
'use client';

import { useEffect, useState } from "react";
import { getChallenges, addChallenge, updateChallenge, deleteChallenge } from "@/lib/challenges-service";
import type { Challenge } from "@/lib/curriculum/types";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, Loader2, MoreHorizontal, Edit, Trash2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { 
    DropdownMenu, 
    DropdownMenuContent, 
    DropdownMenuItem, 
    DropdownMenuTrigger 
} from "../ui/dropdown-menu";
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
import { useToast } from "@/hooks/use-toast";
import { AddChallengeDialog } from "./add-challenge-dialog";
import { EditChallengeDialog } from "./edit-challenge-dialog";

export function ChallengesManagerClient() {
    const [challenges, setChallenges] = useState<Challenge[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
    const { toast } = useToast();

    const fetchChallenges = async () => {
        setIsLoading(true);
        try {
            const data = await getChallenges();
            setChallenges(data);
        } catch (error) {
            console.error("Failed to fetch challenges:", error);
            toast({ title: "Error", description: "Could not fetch challenges.", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchChallenges();
    }, []);

    const handleAddChallenge = async (data: Omit<Challenge, 'createdAt' | 'updatedAt'>) => {
        await addChallenge(data);
        fetchChallenges();
    };

    const handleEditChallenge = async (data: any) => {
        if (!selectedChallenge) return;
        await updateChallenge(selectedChallenge.id, data);
        fetchChallenges();
    };

    const handleDeleteChallenge = async () => {
        if (!selectedChallenge) return;
        try {
            await deleteChallenge(selectedChallenge.id);
            toast({ title: "Success", description: `Challenge "${selectedChallenge.title}" has been deleted.` });
            fetchChallenges();
            setIsDeleteDialogOpen(false);
            setSelectedChallenge(null);
        } catch (error) {
            console.error("Failed to delete challenge:", error);
            toast({ title: "Error", description: "Could not delete the challenge.", variant: "destructive" });
        }
    };

    const handleTogglePublished = async (challenge: Challenge) => {
        try {
            await updateChallenge(challenge.id, { published: !challenge.published });
            setChallenges(prev => prev.map(c => c.id === challenge.id ? { ...c, published: !c.published } : c));
            toast({ title: "Success", description: `Challenge "${challenge.title}" status updated.` });
        } catch(e) {
            toast({ title: "Error", description: "Could not update status.", variant: "destructive" });
        }
    };

    const openEditDialog = (challenge: Challenge) => {
        setSelectedChallenge(challenge);
        setIsEditDialogOpen(true);
    };

    const openDeleteDialog = (challenge: Challenge) => {
        setSelectedChallenge(challenge);
        setIsDeleteDialogOpen(true);
    };

    return (
        <>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>All Challenges</CardTitle>
                        <CardDescription>The central repository for all system challenges.</CardDescription>
                    </div>
                    <Button onClick={() => setIsAddDialogOpen(true)}>
                        <PlusCircle className="mr-2"/>
                        Add Challenge
                    </Button>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex justify-center items-center h-48">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Title</TableHead>
                                    <TableHead>Category</TableHead>
                                    <TableHead>Goal</TableHead>
                                    <TableHead>Rewards</TableHead>
                                    <TableHead>Active</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {challenges.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center h-24">
                                            No challenges found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    challenges.map(challenge => (
                                        <TableRow key={challenge.id}>
                                            <TableCell className="font-medium">{challenge.title}</TableCell>
                                            <TableCell><Badge variant="secondary">{challenge.category}</Badge></TableCell>
                                            <TableCell>{challenge.goal}</TableCell>
                                            <TableCell>{challenge.coinReward} Coins</TableCell>
                                            <TableCell>
                                                <Switch
                                                    checked={challenge.published}
                                                    onCheckedChange={() => handleTogglePublished(challenge)}
                                                    aria-label="Toggle challenge status"
                                                />
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                                            <span className="sr-only">Open menu</span>
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem onClick={() => openEditDialog(challenge)}>
                                                            <Edit className="mr-2 h-4 w-4" />
                                                            Edit
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => openDeleteDialog(challenge)} className="text-destructive">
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
            <AddChallengeDialog 
                isOpen={isAddDialogOpen} 
                onOpenChange={setIsAddDialogOpen}
                onAddChallenge={handleAddChallenge}
            />
            <EditChallengeDialog 
                isOpen={isEditDialogOpen}
                onOpenChange={setIsEditDialogOpen}
                onEditChallenge={handleEditChallenge}
                challenge={selectedChallenge}
            />
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the "{selectedChallenge?.title}" challenge from the system.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteChallenge} className="bg-destructive hover:bg-destructive/90">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
