'use client';

import { useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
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
import { handleAskQuestion, getChapterSummary } from './actions';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Skeleton } from '@/components/ui/skeleton';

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
  const [state, formAction] = useFormState(askQuestionWithSlug, initialState);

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

export function ChapterSummaries({
  bookSlug,
  chapters,
}: {
  bookSlug: string;
  chapters: number;
}) {
  const [summaries, setSummaries] = useState<Record<number, string | null>>({});
  const [loading, setLoading] = useState<Record<number, boolean>>({});
  const [errors, setErrors] = useState<Record<number, string | null>>({});

  const handleGetSummary = async (chapterNumber: number) => {
    if (summaries[chapterNumber] || loading[chapterNumber]) return;

    setLoading((prev) => ({ ...prev, [chapterNumber]: true }));
    setErrors((prev) => ({ ...prev, [chapterNumber]: null }));

    const result = await getChapterSummary({ bookSlug, chapterNumber });

    if (result.error) {
      setErrors((prev) => ({ ...prev, [chapterNumber]: result.error }));
    } else {
      setSummaries((prev) => ({ ...prev, [chapterNumber]: result.summary }));
    }

    setLoading((prev) => ({ ...prev, [chapterNumber]: false }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Chapter Summaries</CardTitle>
        <CardDescription>
          Click on a chapter to get an AI-generated summary.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion
          type="single"
          collapsible
          className="w-full"
          onValueChange={(value) => {
            if (value) {
              const chapterNum = parseInt(value.split('-')[1]);
              handleGetSummary(chapterNum);
            }
          }}
        >
          {Array.from({ length: chapters }, (_, i) => i + 1).map(
            (chapterNum) => (
              <AccordionItem key={chapterNum} value={`chapter-${chapterNum}`}>
                <AccordionTrigger className='font-headline text-lg'>Chapter {chapterNum}</AccordionTrigger>
                <AccordionContent>
                  {loading[chapterNum] && (
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-3/4" />
                    </div>
                  )}
                  {errors[chapterNum] && (
                     <Alert variant="destructive">
                        <Terminal className="h-4 w-4" />
                        <AlertTitle>Error</AlertTitle>
                        <AlertDescription>{errors[chapterNum]}</AlertDescription>
                    </Alert>
                  )}
                  {summaries[chapterNum] && (
                    <p className="text-muted-foreground">{summaries[chapterNum]}</p>
                  )}
                </AccordionContent>
              </AccordionItem>
            )
          )}
        </Accordion>
      </CardContent>
    </Card>
  );
}
