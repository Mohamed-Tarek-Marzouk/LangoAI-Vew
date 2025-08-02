/**
 * @fileOverview Client component to manage the final exam for a curriculum.
 */
'use client';

import { useState } from "react";
import { updateCurriculum } from "@/lib/curriculum-service";
import type { QuizQuestion } from "@/lib/curriculum/types";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Edit } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { EditFinalExamDialog } from "./edit-final-exam-dialog";

type FinalExamClientProps = {
    curriculumId: string;
    curriculumTitle: string;
    finalExam?: QuizQuestion[];
    passPercentage?: number;
}

export function FinalExamClient({ curriculumId, curriculumTitle, finalExam, passPercentage }: FinalExamClientProps) {
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const { toast } = useToast();

    const handleSaveExam = async (data: { questions: QuizQuestion[]; passPercentage: number }) => {
        try {
            await updateCurriculum(curriculumId, {
                finalExam: data.questions,
                finalExamPassPercentage: data.passPercentage,
            });
            toast({ title: "Success", description: "Final track exam has been updated." });
        } catch (error) {
            console.error("Failed to save final exam:", error);
            toast({ title: "Error", description: "Could not save the final exam.", variant: "destructive" });
        }
    };

    return (
        <>
            <Card>
                <CardHeader className="flex flex-row items-start justify-between">
                    <div>
                        <CardTitle>Final Track Exam</CardTitle>
                        <CardDescription>
                            Manage the comprehensive exam for the entire "{curriculumTitle}" track.
                            It becomes available after all levels are completed.
                        </CardDescription>
                    </div>
                     <Button variant="outline" onClick={() => setIsEditDialogOpen(true)}>
                        <Edit className="mr-2 h-4 w-4" />
                        {finalExam && finalExam.length > 0 ? 'Edit Exam' : 'Create Exam'}
                    </Button>
                </CardHeader>
                {finalExam && finalExam.length > 0 && (
                    <CardContent>
                       <p className="text-sm">
                         <span className="font-semibold">{finalExam.length}</span> questions configured.
                       </p>
                       <p className="text-sm">
                         Passing score is <span className="font-semibold">{passPercentage || 80}%</span>.
                       </p>
                    </CardContent>
                )}
            </Card>
            <EditFinalExamDialog
                isOpen={isEditDialogOpen}
                onOpenChange={setIsEditDialogOpen}
                onSave={handleSaveExam}
                exam={{ questions: finalExam, passPercentage }}
                curriculumTitle={curriculumTitle}
            />
        </>
    )
}
