/**
 * @fileOverview Client component to fetch, display, and manage units for a curriculum.
 */
'use client';

import { useEffect, useState } from "react";
import { getUnitsForCurriculum, addUnit, updateUnit, deleteUnit, duplicateUnit } from "@/lib/curriculum-service";
import type { Unit } from "@/lib/curriculum/types";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, Loader2, MoreHorizontal, Edit, Trash2, Copy } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from "next/link";
import { AddUnitDialog } from "./add-unit-dialog";
import { EditUnitDialog } from "./edit-unit-dialog";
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

export function UnitListClient({ curriculumId }: { curriculumId: string }) {
    const [units, setUnits] = useState<Unit[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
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

    const handleAddUnit = async (data: Omit<Unit, 'createdAt' | 'updatedAt'>) => {
        await addUnit(curriculumId, data);
        fetchUnits(); // Refresh list
    };
    
    const handleEditUnit = async (data: any) => {
        if (!selectedUnit) return;
        await updateUnit(curriculumId, selectedUnit.id, data);
        fetchUnits();
    };

    const handleDeleteUnit = async () => {
        if (!selectedUnit) return;
        try {
            await deleteUnit(curriculumId, selectedUnit.id);
            toast({ title: "Success", description: `Unit "${selectedUnit.title}" has been deleted.` });
            fetchUnits();
            setIsDeleteDialogOpen(false);
            setSelectedUnit(null);
        } catch (error) {
            console.error("Failed to delete unit:", error);
            toast({ title: "Error", description: "Could not delete the unit.", variant: "destructive" });
        }
    };

    const handleDuplicateUnit = async (unitId: string) => {
        try {
            await duplicateUnit(curriculumId, unitId, curriculumId);
            toast({ title: "Success", description: "Unit has been duplicated." });
            fetchUnits();
        } catch (error) {
            console.error("Failed to duplicate unit:", error);
            toast({ title: "Error", description: "Could not duplicate the unit.", variant: "destructive" });
        }
    };

    const openEditDialog = (unit: Unit) => {
        setSelectedUnit(unit);
        setIsEditDialogOpen(true);
    };

    const openDeleteDialog = (unit: Unit) => {
        setSelectedUnit(unit);
        setIsDeleteDialogOpen(true);
    };

    return (
        <>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>All Units</CardTitle>
                        <CardDescription>A list of all units in this curriculum.</CardDescription>
                    </div>
                    <Button onClick={() => setIsAddDialogOpen(true)}>
                        <PlusCircle className="mr-2"/>
                        Add Unit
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
                                    <TableHead>Order</TableHead>
                                    <TableHead>Title</TableHead>
                                    <TableHead>Unit Code</TableHead>
                                    <TableHead>Created At</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {units.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center h-24">
                                            No units found. Create one to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    units.map(unit => (
                                        <TableRow key={unit.id}>
                                            <TableCell>{unit.order}</TableCell>
                                            <TableCell className="font-medium">{unit.title}</TableCell>
                                            <TableCell>{unit.unitCode}</TableCell>
                                            <TableCell>{new Date(unit.createdAt.seconds * 1000).toLocaleDateString()}</TableCell>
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
                                                            <Link href={`/admin/curriculums/${curriculumId}/units/${unit.id}`}>Manage Lessons</Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => openEditDialog(unit)}>
                                                            <Edit className="mr-2 h-4 w-4" />
                                                            Edit
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => handleDuplicateUnit(unit.id)}>
                                                            <Copy className="mr-2 h-4 w-4" />
                                                            Duplicate
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem onClick={() => openDeleteDialog(unit)} className="text-destructive">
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
            <AddUnitDialog 
                isOpen={isAddDialogOpen} 
                onOpenChange={setIsAddDialogOpen}
                onAddUnit={handleAddUnit}
            />
            <EditUnitDialog
                isOpen={isEditDialogOpen}
                onOpenChange={setIsEditDialogOpen}
                onEditUnit={handleEditUnit}
                unit={selectedUnit}
            />
             <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the "{selectedUnit?.title}" unit and all lessons inside it.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteUnit} className="bg-destructive hover:bg-destructive/90">
                        Delete
                    </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
