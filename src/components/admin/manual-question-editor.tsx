/**
 * @fileOverview A client component that provides a user-friendly form
 * for manually adding and editing an array of quiz questions.
 */
'use client';

import { useFieldArray, useFormContext } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { PlusCircle, Trash2 } from 'lucide-react';
import { Textarea } from '../ui/textarea';

type ManualQuestionEditorProps = {
    name: string;
}

/**
 * A reusable component for editing a list of questions.
 * It assumes it is rendered inside a `FormProvider` from react-hook-form.
 * The form must have a field with the given `name` which is an array of question objects.
 */
export function ManualQuestionEditor({ name }: ManualQuestionEditorProps) {
  const { control } = useFormContext();
  const { fields, append, remove } = useFieldArray({
    control,
    name,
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
            <span className="sr-only">Remove Question</span>
          </Button>

          <FormField
            control={control}
            name={`${name}.${index}.questionText`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Question {index + 1}</FormLabel>
                <FormControl>
                  <Textarea placeholder="e.g., What is the capital of France?" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name={`${name}.${index}.correctAnswerIndex`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Options (select the correct answer)</FormLabel>
                <FormControl>
                    <RadioGroup
                        onValueChange={(val) => field.onChange(parseInt(val, 10))}
                        value={field.value?.toString()}
                        className="space-y-2"
                        >
                        {[0, 1, 2, 3].map((optionIndex) => (
                            <div key={optionIndex} className="flex items-center gap-2">
                                <RadioGroupItem value={optionIndex.toString()} id={`${name}-${index}-o${optionIndex}-radio`} />
                                <FormField
                                    control={control}
                                    name={`${name}.${index}.options.${optionIndex}`}
                                    render={({ field: optionField }) => (
                                        <FormItem className="flex-1">
                                            <FormControl>
                                            <Input placeholder={`Option ${optionIndex + 1}`} {...optionField} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        ))}
                    </RadioGroup>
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
        onClick={() => append({ questionText: '', options: ['', '', '', ''], correctAnswerIndex: -1 })}
      >
        <PlusCircle className="mr-2 h-4 w-4" />
        Add Question
      </Button>
    </div>
  );
}
