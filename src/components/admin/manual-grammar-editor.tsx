/**
 * @fileOverview A client component that provides a user-friendly form
 * for manually adding and editing an array of grammar rules.
 */
'use client';

import { useFieldArray, useFormContext } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { PlusCircle, Trash2 } from 'lucide-react';
import { Textarea } from '../ui/textarea';

export function ManualGrammarEditor() {
  const { control } = useFormContext();
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'grammar',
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
            <span className="sr-only">Remove Rule</span>
          </Button>

          <FormField
            control={control}
            name={`grammar.${index}.rule`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Grammar Rule {index + 1}</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Present Continuous" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name={`grammar.${index}.example`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Example</FormLabel>
                <FormControl>
                    <Textarea placeholder="e.g., The engineer is testing the concrete." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        onClick={() => append({ rule: '', example: '' })}
      >
        <PlusCircle className="mr-2 h-4 w-4" />
        Add Rule
      </Button>
    </div>
  );
}
