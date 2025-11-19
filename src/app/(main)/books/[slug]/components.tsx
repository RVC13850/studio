'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';
import { handleAskQuestion } from './actions';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? 'Thinking...' : 'Ask'}
    </Button>
  );
}

export function AskTheBookForm({ bookSlug }: { bookSlug: string }) {
  const initialState = { answer: null, error: null };
  const askQuestionWithSlug = handleAskQuestion.bind(null, bookSlug);
  const [state, formAction] = useActionState(askQuestionWithSlug, initialState);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ask the Book</CardTitle>
        <CardDescription>
          Ask any question about the plot, characters, themes, or more.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <Textarea
            name="question"
            placeholder="e.g., What is the main conflict in this story?"
            required
            rows={3}
          />
          <SubmitButton />
        </form>

        {state.error && (
          <Alert variant="destructive" className="mt-4">
            <Terminal className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        )}

        {state.answer && (
          <div className="mt-6 rounded-lg border bg-card p-4 shadow-sm">
            <h3 className="font-semibold text-lg mb-2">Answer:</h3>
            <div className="prose prose-sm max-w-none text-card-foreground">
                <p>{state.answer}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
