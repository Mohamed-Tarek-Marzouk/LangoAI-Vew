/**
 * @fileOverview A dialog for viewing and editing a curriculum's full data as JSON.
 */
'use client';

import { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

type JsonEditorDialogProps = {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    curriculumId: string;
    curriculumTitle: string;
    fetcher: (id: string) => Promise<any>;
    onSave: (id: string, data: any) => Promise<void>;
}

export function JsonEditorDialog({ isOpen, onOpenChange, curriculumId, curriculumTitle, fetcher, onSave }: JsonEditorDialogProps) {
    const [jsonData, setJsonData] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        if (isOpen && curriculumId) {
            const loadData = async () => {
                setIsLoading(true);
                try {
                    const data = await fetcher(curriculumId);
                    setJsonData(JSON.stringify(data, null, 2));
                } catch (error) {
                    console.error("Failed to fetch JSON data", error);
                    toast({ title: "Error", description: "Could not load the data.", variant: "destructive" });
                    onOpenChange(false);
                } finally {
                    setIsLoading(false);
                }
            };
            loadData();
        }
    }, [isOpen, curriculumId, fetcher, toast, onOpenChange]);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const parsedData = JSON.parse(jsonData);
            await onSave(curriculumId, parsedData);
            toast({ title: "Success", description: "The data has been updated from JSON." });
            onOpenChange(false);
        } catch (error) {
            console.error("Failed to save JSON data", error);
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            toast({ title: "Save Error", description: `Could not save changes. Please check if the JSON is valid. Error: ${errorMessage}`, variant: "destructive" });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle>JSON Editor: {curriculumTitle}</DialogTitle>
                    <DialogDescription>
                        View and edit the raw JSON data.
                    </DialogDescription>
                </DialogHeader>
                <Alert variant="destructive">
                    <AlertTitle>Warning</AlertTitle>
                    <AlertDescription>
                        Editing this data directly can have unintended consequences. Ensure your JSON structure is valid before saving.
                    </AlertDescription>
                </Alert>
                <div className="flex-1 min-h-0">
                    {isLoading ? (
                        <div className="flex justify-center items-center h-full">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : (
                        <Textarea
                            value={jsonData}
                            onChange={(e) => setJsonData(e.target.value)}
                            className="w-full h-full font-mono text-xs resize-none"
                            placeholder="Loading JSON data..."
                        />
                    )}
                </div>
                <DialogFooter>
                    <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button type="button" onClick={handleSave} disabled={isSaving || isLoading}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                        Save Changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
