/**
 * @fileOverview A generic component that allows the admin to select how they want
 * to input different types of content (e.g., manual form, JSON, or AI).
 */
'use client';

import { Upload, Edit, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export type InputMethod = 'json' | 'manual' | 'ai';

type ContentInputMethodSelectorProps = {
  contentType: string; // e.g., "Grammar Focus", "Quiz Questions"
  onSelectMethod: (method: InputMethod) => void;
};

const methods = [
  {
    id: 'manual' as InputMethod,
    icon: Edit,
    title: 'Manual Entry',
    description: 'Write each item manually using a form.',
    disabled: false,
  },
  {
    id: 'json' as InputMethod,
    icon: Upload,
    title: 'JSON Input',
    description: 'Paste a pre-formatted JSON string to add items in bulk.',
    disabled: false,
  },
  {
    id: 'ai' as InputMethod,
    icon: Sparkles,
    title: 'AI Generation',
    description: 'Automatically generate content.',
    disabled: true, // As per requirements, this is a placeholder for now.
  },
];

export function ContentInputMethodSelector({ contentType, onSelectMethod }: ContentInputMethodSelectorProps) {
  return (
    <div className="space-y-4 py-6">
      <h3 className="text-lg font-medium text-center">How would you like to input the {contentType}?</h3>
      <div className="grid gap-4 md:grid-cols-3">
        {methods.map((method) => (
          <Card
            key={method.id}
            className={`flex flex-col text-center transition-all ${!method.disabled ? 'hover:border-primary/50 hover:shadow-lg cursor-pointer' : 'bg-muted/50 cursor-not-allowed'}`}
            onClick={() => !method.disabled && onSelectMethod(method.id)}
            aria-disabled={method.disabled}
          >
            <CardHeader className="items-center">
              <div className={`p-3 rounded-lg bg-primary/10 text-primary ${method.disabled ? 'opacity-50' : ''}`}>
                <method.icon className="h-8 w-8" />
              </div>
            </CardHeader>
            <CardContent className="flex-1">
              <CardTitle className="font-headline text-xl">{method.title}{method.disabled ? ' (Coming Soon)' : ''}</CardTitle>
              <p className="text-muted-foreground mt-2 text-sm">{method.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
