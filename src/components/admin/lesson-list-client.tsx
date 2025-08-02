/**
 * @fileOverview Client component to fetch, display, and manage lessons for a unit.
 */
'use client';

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { getLessonsForUnit, addLesson, updateLesson, deleteLesson, duplicateLesson, exportLessonsForUnitAsJson, importLessonsForUnitFromJson } from "@/lib/curriculum-service";
import type { Lesson } from "@/lib/curriculum/types";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, Loader2, MoreHorizontal, Edit, Trash2, Copy, FileJson } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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

const AddLessonDialog = dynamic(() => import('./add-lesson-dialog').then(mod => mod.AddLessonDialog), { ssr: false, loading: () => <Loader2 className="animate-spin" /> });
const EditLessonDialog = dynamic(() => import('./edit-lesson-dialog').then(mod => mod.EditLessonDialog), { ssr: false, loading: () => <Loader2 className="animate-spin" /> });
const JsonEditorDialog = dynamic(() => import('./json-editor-dialog').then(mod => mod.JsonEditorDialog), { ssr: false, loading: () => <Loader2 className="animate-spin" /> });


export function LessonListClient({ curriculumId, unitId }: { curriculumId: string, unitId: string }) {
    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isJsonEditorOpen, setIsJsonEditorOpen] = useState(false);
    const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
    const { toast } = useToast();

    const fetchLessons = async () => {
        setIsLoading(true);
        try {
            const data = await getLessonsForUnit(curriculumId, unitId);
            setLessons(data);
        } catch (error) {
            console.error("Failed to fetch lessons:", error);
            toast({ title: "Error", description: "Could not fetch lessons.", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (curriculumId && unitId) {
            fetchLessons();
        }
    }, [curriculumId, unitId]);

    const handleAddLesson = async (data: Omit<Lesson, 'id' | 'createdAt' | 'updatedAt'>) => {
        await addLesson(curriculumId, unitId, data);
        fetchLessons();
    };

    const handleEditLesson = async (data: any) => {
        if (!selectedLesson) return;
        await updateLesson(curriculumId, unitId, selectedLesson.id, data);
        fetchLessons();
    };

    const handleDeleteLesson = async () => {
        if (!selectedLesson) return;
        try {
            await deleteLesson(curriculumId, unitId, selectedLesson.id);
            toast({ title: "Success", description: `Lesson "${selectedLesson.title}" has been deleted.` });
            fetchLessons();
            setIsDeleteDialogOpen(false);
            setSelectedLesson(null);
        } catch (error) {
            console.error("Failed to delete lesson:", error);
            toast({ title: "Error", description: "Could not delete the lesson.", variant: "destructive" });
        }
    };

    const handleDuplicate = async (lessonId: string) => {
        try {
            await duplicateLesson(curriculumId, unitId, lessonId);
            toast({ title: "Success", description: "Lesson has been duplicated." });
            fetchLessons();
        } catch (error) {
            console.error("Failed to duplicate lesson:", error);
            toast({ title: "Error", description: "Could not duplicate the lesson.", variant: "destructive" });
        }
    };

    const openEditDialog = (lesson: Lesson) => {
        setSelectedLesson(lesson);
        setIsEditDialogOpen(true);
    };

    const openDeleteDialog = (lesson: Lesson) => {
        setSelectedLesson(lesson);
        setIsDeleteDialogOpen(true);
    };


    return (
        <>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>All Lessons</CardTitle>
                        <CardDescription>A list of all lessons in this unit.</CardDescription>
                    </div>
                     <div className="flex gap-2">
                        <Button variant="outline" onClick={() => setIsJsonEditorOpen(true)}>
                            <FileJson className="mr-2"/>
                            Bulk Edit (JSON)
                        </Button>
                        <Button onClick={() => setIsAddDialogOpen(true)}>
                            <PlusCircle className="mr-2"/>
                            Add Lesson
                        </Button>
                    </div>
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
                                    <TableHead>Order</TableHead>
                                    <TableHead>Title</TableHead>
                                    <TableHead>Slug</TableHead>
                                    <TableHead>Created At</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {lessons.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center h-24">
                                            No lessons found. Create one to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    lessons.map(lesson => (
                                        <TableRow key={lesson.id}>
                                            <TableCell>{lesson.order}</TableCell>
                                            <TableCell className="font-medium">{lesson.title}</TableCell>
                                            <TableCell>{lesson.slug}</TableCell>
                                            <TableCell>{new Date(lesson.createdAt.seconds * 1000).toLocaleDateString()}</TableCell>
                                            <TableCell className="text-right">
                                                 <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                                            <span className="sr-only">Open menu</span>
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem onClick={() => openEditDialog(lesson)}>
                                                            <Edit className="mr-2 h-4 w-4" />
                                                            Edit
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => handleDuplicate(lesson.id)}>
                                                            <Copy className="mr-2 h-4 w-4" />
                                                            Duplicate
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem onClick={() => openDeleteDialog(lesson)} className="text-destructive">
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
                <AddLessonDialog 
                    isOpen={isAddDialogOpen} 
                    onOpenChange={setIsAddDialogOpen}
                    onAddLesson={handleAddLesson}
                />
            )}
            {isEditDialogOpen && (
                <EditLessonDialog
                    isOpen={isEditDialogOpen}
                    onOpenChange={setIsEditDialogOpen}
                    onEditLesson={handleEditLesson}
                    lesson={selectedLesson}
                    curriculumId={curriculumId}
                    unitId={unitId}
                />
            )}
            {isJsonEditorOpen && (
                <JsonEditorDialog
                    isOpen={isJsonEditorOpen}
                    onOpenChange={setIsJsonEditorOpen}
                    curriculumId={unitId} // We use unitId as the identifier for lessons
                    curriculumTitle="Lessons"
                    fetcher={() => exportLessonsForUnitAsJson(curriculumId, unitId)}
                    onSave={(id, data) => importLessonsForUnitFromJson(curriculumId, id, data).then(fetchLessons)}
                />
            )}
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the "{selectedLesson?.title}" lesson.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteLesson} className="bg-destructive hover:bg-destructive/90">
                        Delete
                    </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
