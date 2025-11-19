'use server';

import { askTheBook } from '@/ai/flows/ask-the-book';
import { summarizeChapter } from '@/ai/flows/chapter-summaries';
import { promises as fs } from 'fs';
import path from 'path';

export interface AskBookState {
  answer: string | null;
  error?: string | null;
}

export async function handleAskQuestion(
  bookSlug: string,
  prevState: AskBookState,
  formData: FormData
): Promise<AskBookState> {
  const question = formData.get('question') as string;

  if (!question || question.trim().length === 0) {
    return { answer: null, error: 'Please enter a question.' };
  }

  try {
    const response = await askTheBook({ bookName: bookSlug, question });
    return { answer: response.answer, error: null };
  } catch (e: any) {
    console.error(e);
    return { answer: null, error: 'An error occurred while asking the book. Please try again.' };
  }
}

export async function getChapterSummary({
  bookSlug,
  chapterNumber,
}: {
  bookSlug: string;
  chapterNumber: number;
}): Promise<{ summary: string | null, error?: string | null }> {
  try {
    const filePath = path.join(process.cwd(), 'books', `${bookSlug}.txt`);
    const bookContent = await fs.readFile(filePath, 'utf-8');
    const response = await summarizeChapter({ bookContent, chapterNumber });
    return { summary: response.summary };
  } catch (e: any) {
    console.error(e);
    return { summary: null, error: 'Failed to generate chapter summary.' };
  }
}
