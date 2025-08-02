/**
 * @fileOverview Client component to manage the final quiz for a single unit.
 */
'use client';

import { useEffect, useState } from "react";
import { getUnit, updateUnit } from "@/lib/curriculum-service";
import type { QuizQuestion, Unit } from "@/lib/curriculum/types";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Edit } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { EditFinalQuizDialog } from "./edit-final-quiz-dialog";

type UnitQuizManagerClientProps = {
    curriculumId: string;
    unitId: string;
}

export function UnitQuizManagerClient({ curriculumId, unitId }: UnitQuizManagerClientProps) {
    const [unit, setUnit] = useState<Unit | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const { toast } = useToast();

    const fetchUnit = async () => {
        setIsLoading(true);
        try {
            const unitData = await getUnit(curriculumId, unitId);
            setUnit(unitData);
        } catch (error) {
            console.error("Failed to fetch unit:", error);
            toast({ title: "Error", description: "Could not fetch unit details.", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (curriculumId && unitId) {
            fetchUnit();
        }
    }, [curriculumId, unitId]);

    const handleSaveQuiz = async (data: { questions: QuizQuestion[]; passPercentage: number }) => {
        try {
            await updateUnit(curriculumId, unitId, {
                finalQuiz: data.questions,
                passPercentage: data.passPercentage,
            });
            toast({ title: "Success", description: "Unit quiz has been updated." });
            fetchUnit(); // Refresh the data
        } catch (error) {
            console.error("Failed to save unit quiz:", error);
            toast({ title: "Error", description: "Could not save the unit quiz.", variant: "destructive" });
        }
    };
    
    if (isLoading) {
        return (
             <Card>
                <CardHeader>
                    <CardTitle>Unit Final Quiz</CardTitle>
                    <CardDescription>
                        The final assessment for this unit. Users must pass this quiz to unlock the next unit.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-center h-24">
                     <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </CardContent>
            </Card>
        )
    }

    return (
        <>
            <Card>
                <CardHeader className="flex flex-row items-start justify-between">
                    <div>
                        <CardTitle>Unit Final Quiz</CardTitle>
                        <CardDescription>
                            The final assessment for this unit. Users must pass this quiz to unlock the next unit.
                        </CardDescription>
                    </div>
                     <Button variant="outline" onClick={() => setIsEditDialogOpen(true)}>
                        <Edit className="mr-2 h-4 w-4" />
                        {unit?.finalQuiz && unit.finalQuiz.length > 0 ? 'Edit Quiz' : 'Create Quiz'}
                    </Button>
                </CardHeader>
                {unit?.finalQuiz && unit.finalQuiz.length > 0 && (
                    <CardContent>
                       <p className="text-sm">
                         <span className="font-semibold">{unit.finalQuiz.length}</span> questions configured.
                       </p>
                       <p className="text-sm">
                         Passing score is <span className="font-semibold">{unit.passPercentage || 80}%</span>.
                       </p>
                    </CardContent>
                )}
            </Card>
            <EditFinalQuizDialog
                isOpen={isEditDialogOpen}
                onOpenChange={setIsEditDialogOpen}
                onSave={handleSaveQuiz}
                unit={unit}
            />
        </>
    )
}
