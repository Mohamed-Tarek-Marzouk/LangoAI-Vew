/**
 * @fileOverview Client component to manage games within a lesson.
 */
'use client';

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { 
    getGamesForLesson, 
    addFlashcardGame, 
    updateFlashcardGame, 
    addGrammarBuilderGame, 
    updateGrammarBuilderGame, 
    deleteGame, 
    addSpellingChallengeGame, 
    updateSpellingChallengeGame,
    addListeningMcqGame,
    updateListeningMcqGame
} from "@/lib/games-service";
import type { Game, Flashcard } from "@/lib/curriculum/types";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, Loader2, MoreHorizontal, Edit, Trash2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
    DropdownMenu, 
    DropdownMenuContent, 
    DropdownMenuItem, 
    DropdownMenuTrigger,
    DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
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

const EditFlashcardGameDialog = dynamic(() => import('./edit-flashcard-game-dialog').then(mod => mod.EditFlashcardGameDialog), { ssr: false, loading: () => <Loader2 className="animate-spin" /> });
const EditGrammarBuilderGameDialog = dynamic(() => import('./edit-grammar-builder-game-dialog').then(mod => mod.EditGrammarBuilderGameDialog), { ssr: false, loading: () => <Loader2 className="animate-spin" /> });
const EditSpellingChallengeGameDialog = dynamic(() => import('./edit-spelling-challenge-game-dialog').then(mod => mod.EditSpellingChallengeGameDialog), { ssr: false, loading: () => <Loader2 className="animate-spin" /> });
const EditListeningMcqGameDialog = dynamic(() => import('./edit-listening-mcq-game-dialog').then(mod => mod.EditListeningMcqGameDialog), { ssr: false, loading: () => <Loader2 className="animate-spin" /> });


export function GameListClient({ curriculumId, unitId, lessonId }: { curriculumId: string, unitId: string, lessonId: string }) {
    const [games, setGames] = useState<Game[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedGame, setSelectedGame] = useState<Game | null>(null);
    const [dialogType, setDialogType] = useState<'flashcard' | 'grammar-builder' | 'spelling-challenge' | 'listening-mcq' | null>(null);
    
    const { toast } = useToast();

    const fetchGames = async () => {
        setIsLoading(true);
        try {
            const data = await getGamesForLesson(curriculumId, unitId, lessonId);
            setGames(data);
        } catch (error) {
            console.error("Failed to fetch games:", error);
            toast({ title: "Error", description: "Could not fetch games for this lesson.", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (curriculumId && unitId && lessonId) {
            fetchGames();
        }
    }, [curriculumId, unitId, lessonId]);

    const handleAddGame = (type: 'flashcard' | 'grammar-builder' | 'spelling-challenge' | 'listening-mcq') => {
        setSelectedGame(null); // It's a new game
        setDialogType(type);
        setIsEditDialogOpen(true);
    };

    const handleSaveGame = async (data: any) => {
        if (!dialogType) return;
        
        try {
            if (dialogType === 'flashcard') {
                selectedGame 
                    ? await updateFlashcardGame(curriculumId, unitId, lessonId, selectedGame.id, data)
                    : await addFlashcardGame(curriculumId, unitId, lessonId, data);
            } else if (dialogType === 'grammar-builder') {
                 selectedGame
                    ? await updateGrammarBuilderGame(curriculumId, unitId, lessonId, selectedGame.id, data)
                    : await addGrammarBuilderGame(curriculumId, unitId, lessonId, data);
            } else if (dialogType === 'spelling-challenge') {
                 selectedGame
                    ? await updateSpellingChallengeGame(curriculumId, unitId, lessonId, selectedGame.id, data)
                    : await addSpellingChallengeGame(curriculumId, unitId, lessonId, data);
            } else if (dialogType === 'listening-mcq') {
                selectedGame
                    ? await updateListeningMcqGame(curriculumId, unitId, lessonId, selectedGame.id, data)
                    : await addListeningMcqGame(curriculumId, unitId, lessonId, data);
            }
            fetchGames();
        } catch (error) {
            console.error("Failed to save game:", error);
            toast({ title: "Error Saving Game", description: "An error occurred while saving the game.", variant: "destructive" });
        }
    };

    const handleDeleteGame = async () => {
        if (!selectedGame) return;
        try {
            await deleteGame(curriculumId, unitId, lessonId, selectedGame.id);
            toast({ title: "Success", description: `Game has been deleted.` });
            fetchGames();
            setIsDeleteDialogOpen(false);
            setSelectedGame(null);
        } catch (error) {
            console.error("Failed to delete game:", error);
            toast({ title: "Error", description: "Could not delete the game.", variant: "destructive" });
        }
    };

    const openEditDialog = (game: Game) => {
        setSelectedGame(game);
        setDialogType(game.type as any);
        setIsEditDialogOpen(true);
    };

    const openDeleteDialog = (game: Game) => {
        setSelectedGame(game);
        setIsDeleteDialogOpen(true);
    };

    const renderGameContent = (game: Game) => {
        switch(game.type) {
            case 'flashcard':
                return `${game.cards?.length || 0} cards`;
            case 'grammar-builder':
                return `Sentence: "${game.sentence}"`;
            case 'spelling-challenge':
                return `${game.challenges?.length || 0} words`;
            case 'listening-mcq':
                return `Sentence: "${game.sentence}"`;
            default:
                return 'N/A';
        }
    }

    return (
        <>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>All Games</CardTitle>
                        <CardDescription>A list of all games in this lesson.</CardDescription>
                    </div>
                     <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                           <Button><PlusCircle className="mr-2"/> Add Game</Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                           <DropdownMenuItem onClick={() => handleAddGame('flashcard')}>
                                Flashcard Game
                           </DropdownMenuItem>
                           <DropdownMenuItem onClick={() => handleAddGame('grammar-builder')}>
                                Grammar Builder Game
                           </DropdownMenuItem>
                           <DropdownMenuItem onClick={() => handleAddGame('spelling-challenge')}>
                                Spelling Challenge
                           </DropdownMenuItem>
                           <DropdownMenuItem onClick={() => handleAddGame('listening-mcq')}>
                                Listening MCQ
                           </DropdownMenuItem>
                        </DropdownMenuContent>
                     </DropdownMenu>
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
                                    <TableHead>Game Type</TableHead>
                                    <TableHead>Content</TableHead>
                                    <TableHead>Created At</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {games.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center h-24">
                                            No games found. Create one to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    games.map(game => (
                                        <TableRow key={game.id}>
                                            <TableCell className="font-medium capitalize">{game.type.replace(/-/g, ' ')}</TableCell>
                                            <TableCell className="truncate max-w-xs">{renderGameContent(game)}</TableCell>
                                            <TableCell>{new Date(game.createdAt.seconds * 1000).toLocaleDateString()}</TableCell>
                                            <TableCell className="text-right">
                                                 <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                                            <span className="sr-only">Open menu</span>
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem onClick={() => openEditDialog(game)}>
                                                            <Edit className="mr-2 h-4 w-4" />
                                                            Edit
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => openDeleteDialog(game)} className="text-destructive">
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
            {isEditDialogOpen && dialogType === 'flashcard' && (
                <EditFlashcardGameDialog
                    isOpen={isEditDialogOpen}
                    onOpenChange={setIsEditDialogOpen}
                    onSave={handleSaveGame}
                    game={selectedGame}
                />
            )}
            {isEditDialogOpen && dialogType === 'grammar-builder' && (
                <EditGrammarBuilderGameDialog
                    isOpen={isEditDialogOpen}
                    onOpenChange={setIsEditDialogOpen}
                    onSave={handleSaveGame}
                    game={selectedGame}
                />
            )}
             {isEditDialogOpen && dialogType === 'spelling-challenge' && (
                <EditSpellingChallengeGameDialog
                    isOpen={isEditDialogOpen}
                    onOpenChange={setIsEditDialogOpen}
                    onSave={handleSaveGame}
                    game={selectedGame}
                />
            )}
            {isEditDialogOpen && dialogType === 'listening-mcq' && (
                <EditListeningMcqGameDialog
                    isOpen={isEditDialogOpen}
                    onOpenChange={setIsEditDialogOpen}
                    onSave={handleSaveGame}
                    game={selectedGame}
                />
            )}
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete this game and all its content.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteGame} className="bg-destructive hover:bg-destructive/90">
                        Delete
                    </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
