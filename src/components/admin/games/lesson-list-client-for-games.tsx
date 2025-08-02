/**
 * @fileOverview Client component to display lessons for game navigation.
 */

'use client';

import { useEffect, useState } from "react";
import { getLessonsForUnit } from "@/lib/curriculum-service";
import type { Lesson } from "@/lib/curriculum/types";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";

export function LessonListClientForGames({ curriculumId, unitId }: { curriculumId: string, unitId: string }) {
    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [isLoading, setIsLoading] = useState(true);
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

    return (
        <Card>
            <CardHeader>
                <CardTitle>All Lessons</CardTitle>
                <CardDescription>Select a lesson to manage its games.</CardDescription>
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
                                <TableHead>Created At</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {lessons.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center h-24">
                                        No lessons found in this unit.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                lessons.map(lesson => (
                                    <TableRow key={lesson.id}>
                                        <TableCell>{lesson.order}</TableCell>
                                        <TableCell className="font-medium">{lesson.title}</TableCell>
                                        <TableCell>{new Date(lesson.createdAt.seconds * 1000).toLocaleDateString()}</TableCell>
                                        <TableCell className="text-right">
                                            <Button asChild variant="outline">
                                                <Link href={`/admin/games/${curriculumId}/units/${unitId}/lessons/${lesson.id}`}>Manage Games</Link>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                )}
            </CardContent>
        </Card>
    )
}
