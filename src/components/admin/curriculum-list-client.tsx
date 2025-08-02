/**
 * @fileOverview Client component to fetch, display, and manage curriculums.
 * This component handles the state and user interactions for the curriculum list.
 */

'use client';

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { getCurriculums, addCurriculum, updateCurriculum, deleteCurriculum, duplicateCurriculum, exportCurriculumAsJson, importCurriculumFromJson } from "@/lib/curriculum-service";
import type { Curriculum } from "@/lib/curriculum/types";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, Loader2, MoreHorizontal, Trash2, Edit, Copy, FileJson } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { 
    DropdownMenu, 
    DropdownMenuContent, 
    DropdownMenuItem, 
    DropdownMenuTrigger,
    DropdownMenuSeparator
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

const AddCurriculumDialog = dynamic(() => import('./add-curriculum-dialog').then(mod => mod.AddCurriculumDialog), { ssr: false, loading: () => <Loader2 className="animate-spin" /> });
const EditCurriculumDialog = dynamic(() => import('./edit-curriculum-dialog').then(mod => mod.EditCurriculumDialog), { ssr: false, loading: () => <Loader2 className="animate-spin" /> });
const JsonEditorDialog = dynamic(() => import('./json-editor-dialog').then(mod => mod.JsonEditorDialog), { ssr: false, loading: () => <Loader2 className="animate-spin" /> });


export function CurriculumListClient() {
    const [curriculums, setCurriculums] = useState<Curriculum[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isJsonEditorOpen, setIsJsonEditorOpen] = useState(false);
    const [selectedCurriculum, setSelectedCurriculum] = useState<Curriculum | null>(null);
    const { toast } = useToast();

    const fetchCurriculums = async () => {
        setIsLoading(true);
        try {
            const data = await getCurriculums();
            setCurriculums(data);
        } catch (error) {
            console.error("Failed to fetch curriculums:", error);
            toast({ title: "Error", description: "Could not fetch curriculums.", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchCurriculums();
    }, []);

    const handleAddCurriculum = async (data: Omit<Curriculum, 'createdAt' | 'updatedAt'>) => {
        await addCurriculum(data);
        fetchCurriculums(); // Refresh list
    };

    const handleEditCurriculum = async (data: any) => {
        if (!selectedCurriculum) return;
        await updateCurriculum(selectedCurriculum.id, data);
        fetchCurriculums();
    };

    const handleDeleteCurriculum = async () => {
        if (!selectedCurriculum) return;
        try {
            await deleteCurriculum(selectedCurriculum.id);
            toast({ title: "Success", description: `Curriculum "${selectedCurriculum.title}" has been deleted.` });
            fetchCurriculums();
            setIsDeleteDialogOpen(false);
            setSelectedCurriculum(null);
        } catch (error) {
            console.error("Failed to delete curriculum:", error);
            toast({ title: "Error", description: "Could not delete the curriculum.", variant: "destructive" });
        }
    };

    const handleDuplicateCurriculum = async (id: string) => {
        try {
            await duplicateCurriculum(id);
            toast({ title: "Success", description: "Curriculum has been duplicated." });
            fetchCurriculums();
        } catch (error) {
            console.error("Failed to duplicate curriculum:", error);
            toast({ title: "Error", description: "Could not duplicate the curriculum.", variant: "destructive" });
        }
    }
    
    const openJsonEditor = (curriculum: Curriculum) => {
        setSelectedCurriculum(curriculum);
        setIsJsonEditorOpen(true);
    };

    const openEditDialog = (curriculum: Curriculum) => {
        setSelectedCurriculum(curriculum);
        setIsEditDialogOpen(true);
    };

    const openDeleteDialog = (curriculum: Curriculum) => {
        setSelectedCurriculum(curriculum);
        setIsDeleteDialogOpen(true);
    };


    return (
        <>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>All Learning Tracks</CardTitle>
                        <CardDescription>A list of all curriculums in the system.</CardDescription>
                    </div>
                    <Button onClick={() => setIsAddDialogOpen(true)}>
                        <PlusCircle className="mr-2"/>
                        Add Curriculum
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
                                    <TableHead>Price</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Created At</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {curriculums.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center h-24">
                                            No curriculums found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    curriculums.map(curriculum => (
                                        <TableRow key={curriculum.id}>
                                            <TableCell className="font-medium">{curriculum.title}</TableCell>
                                            <TableCell>{(curriculum.price ?? 0) > 0 ? `${curriculum.price} coins` : 'Free'}</TableCell>
                                            <TableCell>
                                                <Badge variant={curriculum.published ? 'default' : 'secondary'} className={curriculum.published ? 'bg-success hover:bg-success/90' : ''}>
                                                    {curriculum.published ? 'Published' : 'Draft'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>{new Date(curriculum.createdAt.seconds * 1000).toLocaleDateString()}</TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                                            <span className="sr-only">Open menu</span>
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem asChild>
                                                            <Link href={`/admin/curriculums/${curriculum.id}`}>Manage Units</Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => openEditDialog(curriculum)}>
                                                            <Edit className="mr-2 h-4 w-4" />
                                                            Edit
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => handleDuplicateCurriculum(curriculum.id)}>
                                                            <Copy className="mr-2 h-4 w-4" />
                                                            Duplicate
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => openJsonEditor(curriculum)}>
                                                            <FileJson className="mr-2 h-4 w-4" />
                                                            View/Edit JSON
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem onClick={() => openDeleteDialog(curriculum)} className="text-destructive">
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
            {isAddDialogOpen && (
                <AddCurriculumDialog 
                    isOpen={isAddDialogOpen} 
                    onOpenChange={setIsAddDialogOpen}
                    onAddCurriculum={handleAddCurriculum}
                />
            )}
            {isEditDialogOpen && (
                <EditCurriculumDialog 
                    isOpen={isEditDialogOpen}
                    onOpenChange={setIsEditDialogOpen}
                    onEditCurriculum={handleEditCurriculum}
                    curriculum={selectedCurriculum}
                />
            )}
            {isJsonEditorOpen && (
                 <JsonEditorDialog
                    isOpen={isJsonEditorOpen}
                    onOpenChange={setIsJsonEditorOpen}
                    curriculumId={selectedCurriculum?.id ?? ''}
                    curriculumTitle={selectedCurriculum?.title ?? ''}
                    onSave={async (id, data) => {
                        await importCurriculumFromJson(id, data);
                        await fetchCurriculums();
                    }}
                    fetcher={exportCurriculumAsJson}
                />
            )}
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the "{selectedCurriculum?.title}" curriculum. Note: This does not delete the units and lessons inside it.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteCurriculum} className="bg-destructive hover:bg-destructive/90">
                        Delete
                    </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
