/**
 * @fileOverview A client component for manually adding and editing lesson vocabulary.
 */
'use client';

import { useFieldArray, useFormContext } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { PlusCircle, Trash2 } from 'lucide-react';

export function ManualVocabularyEditor() {
  const { control } = useFormContext();
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'vocabulary',
  });

  return (
    <div className="space-y-4">
      {fields.map((field, index) => (
        <div key={field.id} className="p-4 border rounded-lg space-y-4 relative bg-card">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 h-7 w-7"
            onClick={() => remove(index)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
            <span className="sr-only">Remove Word</span>
          </Button>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={control}
              name={`vocabulary.${index}.term`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Term (English)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Photosynthesis" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={control}
              name={`vocabulary.${index}.translation`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Translation (Arabic)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., التمثيل الضوئي" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        onClick={() => append({ term: '', translation: '' })}
      >
        <PlusCircle className="mr-2 h-4 w-4" />
        Add Word
      </Button>
    </div>
  );
}
