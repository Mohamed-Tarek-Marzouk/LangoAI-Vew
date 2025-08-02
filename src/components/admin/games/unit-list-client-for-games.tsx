/**
 * @fileOverview Client component to display units for game navigation.
 */

'use client';

import { useEffect, useState } from "react";
import { getUnitsForCurriculum } from "@/lib/curriculum-service";
import type { Unit } from "@/lib/curriculum/types";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";

export function UnitListClientForGames({ curriculumId }: { curriculumId: string }) {
    const [units, setUnits] = useState<Unit[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { toast } = useToast();

    const fetchUnits = async () => {
        setIsLoading(true);
        try {
            const data = await getUnitsForCurriculum(curriculumId);
            setUnits(data);
        } catch (error) {
            console.error("Failed to fetch units:", error);
            toast({ title: "Error", description: "Could not fetch units.", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (curriculumId) {
            fetchUnits();
        }
    }, [curriculumId]);

    return (
        <Card>
            <CardHeader>
                <CardTitle>All Units</CardTitle>
                <CardDescription>Select a unit to manage its games.</CardDescription>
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
                            {units.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center h-24">
                                        No units found in this curriculum.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                units.map(unit => (
                                    <TableRow key={unit.id}>
                                        <TableCell>{unit.order}</TableCell>
                                        <TableCell className="font-medium">{unit.title}</TableCell>
                                        <TableCell>{new Date(unit.createdAt.seconds * 1000).toLocaleDateString()}</TableCell>
                                        <TableCell className="text-right">
                                            <Button asChild variant="outline">
                                                <Link href={`/admin/games/${curriculumId}/units/${unit.id}`}>Select</Link>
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
