/**
 * @fileOverview Client component to manage level assessments for a curriculum.
 */
'use client';

import { useEffect, useState, useMemo } from "react";
import { getUnitsForCurriculum, getLevelAssessments, updateLevelAssessment } from "@/lib/curriculum-service";
import type { Unit, LevelAssessment } from "@/lib/curriculum/types";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Edit } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { EditLevelAssessmentDialog } from "./edit-level-assessment-dialog";

export function LevelAssessmentListClient({ curriculumId }: { curriculumId: string }) {
    const [units, setUnits] = useState<Unit[]>([]);
    const [assessments, setAssessments] = useState<Record<string, LevelAssessment>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [selectedLevel, setSelectedLevel] = useState<string | null>(null);
    const { toast } = useToast();

    const fetchLevelData = async () => {
        setIsLoading(true);
        try {
            const [unitData, assessmentData] = await Promise.all([
                getUnitsForCurriculum(curriculumId),
                getLevelAssessments(curriculumId),
            ]);
            setUnits(unitData);
            
            const assessmentMap = assessmentData.reduce((acc, assessment) => {
                acc[assessment.id] = assessment;
                return acc;
            }, {} as Record<string, LevelAssessment>);
            setAssessments(assessmentMap);

        } catch (error) {
            console.error("Failed to fetch level data:", error);
            toast({ title: "Error", description: "Could not fetch level data.", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (curriculumId) {
            fetchLevelData();
        }
    }, [curriculumId]);

    const levels = useMemo(() => {
        const levelSet = new Set<string>();
        units.forEach(unit => {
            const levelCode = unit.unitCode.split('.')[0];
            if (levelCode) {
                levelSet.add(levelCode);
            }
        });
        return Array.from(levelSet).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    }, [units]);

    const handleSaveAssessment = async (data: any) => {
        if (!selectedLevel) return;
        await updateLevelAssessment(curriculumId, selectedLevel, data);
        fetchLevelData();
    };

    const openEditDialog = (levelCode: string) => {
        setSelectedLevel(levelCode);
        setIsEditDialogOpen(true);
    };

    return (
        <>
            <Card>
                <CardHeader>
                    <CardTitle>Level Assessments</CardTitle>
                    <CardDescription>Manage the comprehensive assessments for each level in this curriculum.</CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex justify-center items-center h-32">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Level</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Question Count</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {levels.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center h-24">
                                            No levels defined yet. Add units with codes like "A0.1" to create levels.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    levels.map(levelCode => {
                                        const assessment = assessments[levelCode];
                                        return (
                                            <TableRow key={levelCode}>
                                                <TableCell className="font-bold">{levelCode}</TableCell>
                                                <TableCell>{assessment ? 'Created' : 'Not Created'}</TableCell>
                                                <TableCell>{assessment?.questions?.length || 0}</TableCell>
                                                <TableCell className="text-right">
                                                    <Button variant="outline" onClick={() => openEditDialog(levelCode)}>
                                                        <Edit className="mr-2 h-4 w-4" />
                                                        {assessment ? 'Edit' : 'Create'} Assessment
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        )
                                    })
                                )}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
            <EditLevelAssessmentDialog
                isOpen={isEditDialogOpen}
                onOpenChange={setIsEditDialogOpen}
                onSave={handleSaveAssessment}
                assessment={selectedLevel ? assessments[selectedLevel] : null}
                levelCode={selectedLevel || ''}
            />
        </>
    )
}
