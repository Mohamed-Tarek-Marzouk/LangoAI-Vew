/**
 * @fileOverview Client component to manage shop items.
 */
'use client';

import { useEffect, useState } from "react";
import type { ShopItem } from "@/lib/curriculum/types";
import { getShopItems, addShopItem, updateShopItem, deleteShopItem } from "@/lib/shop-service";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, Loader2, MoreHorizontal, Edit, Trash2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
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
import { AddShopItemDialog } from "./add-shop-item-dialog";
import { EditShopItemDialog } from "./edit-shop-item-dialog";

export function ShopManagerClient() {
    const [items, setItems] = useState<ShopItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<ShopItem | null>(null);
    const { toast } = useToast();

    const fetchItems = async () => {
        setIsLoading(true);
        try {
            const data = await getShopItems();
            setItems(data);
        } catch (error) {
            console.error("Failed to fetch shop items:", error);
            toast({ title: "Error", description: "Could not fetch shop items.", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchItems();
    }, []);

    const handleAddItem = async (id: string, data: Omit<ShopItem, 'id' | 'createdAt' | 'updatedAt'>) => {
        await addShopItem(id, data);
        fetchItems();
    };

    const handleEditItem = async (data: any) => {
        if (!selectedItem) return;
        await updateShopItem(selectedItem.id, data);
        fetchItems();
    };

    const handleDeleteItem = async () => {
        if (!selectedItem) return;
        try {
            await deleteShopItem(selectedItem.id);
            toast({ title: "Success", description: `Item "${selectedItem.name}" has been deleted.` });
            fetchItems();
            setIsDeleteDialogOpen(false);
            setSelectedItem(null);
        } catch (error) {
            console.error("Failed to delete item:", error);
            toast({ title: "Error", description: "Could not delete the item.", variant: "destructive" });
        }
    };

    const openEditDialog = (item: ShopItem) => {
        setSelectedItem(item);
        setIsEditDialogOpen(true);
    };

    const openDeleteDialog = (item: ShopItem) => {
        setSelectedItem(item);
        setIsDeleteDialogOpen(true);
    };

    return (
        <>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>All Shop Items</CardTitle>
                        <CardDescription>A list of all items available for purchase.</CardDescription>
                    </div>
                    <Button onClick={() => setIsAddDialogOpen(true)}>
                        <PlusCircle className="mr-2"/>
                        Add Item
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
                                    <TableHead>Name</TableHead>
                                    <TableHead>Price (Coins)</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {items.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center h-24">
                                            No shop items found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    items.map(item => (
                                        <TableRow key={item.id}>
                                            <TableCell className="font-medium">{item.name}</TableCell>
                                            <TableCell>{item.price}</TableCell>
                                            <TableCell>
                                                <Badge variant={item.published ? 'default' : 'secondary'} className={item.published ? 'bg-success hover:bg-success/90' : ''}>
                                                    {item.published ? 'Published' : 'Draft'}
                                                </Badge>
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
                                                        <DropdownMenuItem onClick={() => openEditDialog(item)}>
                                                            <Edit className="mr-2 h-4 w-4" />
                                                            Edit
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => openDeleteDialog(item)} className="text-destructive">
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
            <AddShopItemDialog 
                isOpen={isAddDialogOpen} 
                onOpenChange={setIsAddDialogOpen}
                onAddItem={handleAddItem}
            />
            <EditShopItemDialog 
                isOpen={isEditDialogOpen}
                onOpenChange={setIsEditDialogOpen}
                onEditItem={handleEditItem}
                item={selectedItem}
            />
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the "{selectedItem?.name}" item from the shop.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteItem} className="bg-destructive hover:bg-destructive/90">
                        Delete
                    </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
