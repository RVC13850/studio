'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating chapter summaries of a book.
 *
 * - summarizeChapter - A function that takes book content and a chapter number as input and returns a summary of the chapter.
 * - ChapterSummaryInput - The input type for the summarizeChapter function.
 * - ChapterSummaryOutput - The return type for the summarizeChapter function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ChapterSummaryInputSchema = z.object({
  bookContent: z.string().describe('The complete content of the book.'),
  chapterNumber: z.number().describe('The chapter number to summarize.'),
});
export type ChapterSummaryInput = z.infer<typeof ChapterSummaryInputSchema>;

const ChapterSummaryOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the specified chapter.'),
});
export type ChapterSummaryOutput = z.infer<typeof ChapterSummaryOutputSchema>;

export async function summarizeChapter(
  input: ChapterSummaryInput
): Promise<ChapterSummaryOutput> {
  return summarizeChapterFlow(input);
}

const prompt = ai.definePrompt({
  name: 'chapterSummaryPrompt',
  input: {schema: ChapterSummaryInputSchema},
  output: {schema: ChapterSummaryOutputSchema},
  prompt: `You are an AI assistant designed to provide chapter summaries for books.

  Given the content of the book and a specific chapter number, your task is to generate a concise and informative summary of that chapter.
  The summary should capture the key events, main ideas, and important details of the chapter.

  Book Content: {{{bookContent}}}
  Chapter Number: {{{chapterNumber}}}

  Summary:`,
});

const summarizeChapterFlow = ai.defineFlow(
  {
    name: 'summarizeChapterFlow',
    inputSchema: ChapterSummaryInputSchema,
    outputSchema: ChapterSummaryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
