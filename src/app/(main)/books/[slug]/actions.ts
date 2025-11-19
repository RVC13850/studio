'use server';

import { askTheBook } from '@/ai/flows/ask-the-book';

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
