/**
 * @fileOverview Client component to fetch and display curriculums for game navigation.
 */

'use client';

import { useEffect, useState } from "react";
import { getCurriculums } from "@/lib/curriculum-service";
import type { Curriculum } from "@/lib/curriculum/types";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";

export function CurriculumListClientForGames() {
    const [curriculums, setCurriculums] = useState<Curriculum[]>([]);
    const [isLoading, setIsLoading] = useState(true);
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

    return (
        <Card>
            <CardHeader>
                <CardTitle>All Learning Tracks</CardTitle>
                <CardDescription>Select a curriculum to manage its games.</CardDescription>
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
                                <TableHead>Status</TableHead>
                                <TableHead>Created At</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {curriculums.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center h-24">
                                        No curriculums found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                curriculums.map(curriculum => (
                                    <TableRow key={curriculum.id}>
                                        <TableCell className="font-medium">{curriculum.title}</TableCell>
                                        <TableCell>
                                            <Badge variant={curriculum.published ? 'default' : 'secondary'} className={curriculum.published ? 'bg-success hover:bg-success/90' : ''}>
                                                {curriculum.published ? 'Published' : 'Draft'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>{new Date(curriculum.createdAt.seconds * 1000).toLocaleDateString()}</TableCell>
                                        <TableCell className="text-right">
                                            <Button asChild variant="outline">
                                                <Link href={`/admin/games/${curriculum.id}`}>Select</Link>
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
