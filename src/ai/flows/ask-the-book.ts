'use server';

/**
 * @fileOverview A flow that allows users to ask questions about a book and receive answers grounded in the book's content.
 *
 * - askTheBook - A function that handles the question answering process.
 * - AskTheBookInput - The input type for the askTheBook function.
 * - AskTheBookOutput - The return type for the askTheBook function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import * as fs from 'fs';

const AskTheBookInputSchema = z.object({
  bookName: z.string().describe('The name of the book to ask questions about.'),
  question: z.string().describe('The question to ask about the book.'),
});
export type AskTheBookInput = z.infer<typeof AskTheBookInputSchema>;

const AskTheBookOutputSchema = z.object({
  answer: z.string().describe('The answer to the question about the book.'),
});
export type AskTheBookOutput = z.infer<typeof AskTheBookOutputSchema>;

export async function askTheBook(input: AskTheBookInput): Promise<AskTheBookOutput> {
  return askTheBookFlow(input);
}

const getBookContent = ai.defineTool({
  name: 'getBookContent',
  description: 'Retrieves the content of a book from a .txt file.',
  inputSchema: z.object({
    bookName: z.string().describe('The name of the book to retrieve content for.'),
  }),
  outputSchema: z.string(),
}, async (input) => {
  const filePath = `books/${input.bookName}.txt`;
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return content;
  } catch (error) {
    console.error(`Failed to read book content from ${filePath}:`, error);
    return `Book content not found for ${input.bookName}.`;
  }
});

const prompt = ai.definePrompt({
  name: 'askTheBookPrompt',
  input: {schema: AskTheBookInputSchema},
  output: {schema: AskTheBookOutputSchema},
  tools: [getBookContent],
  prompt: `You are a helpful AI assistant that answers questions about books. 

  The user is asking a question about the book "{{{bookName}}}".
  Use the getBookContent tool to retrieve the book's content to answer the question.
  Answer the question based on the book content. 

  Question: {{{question}}}
  `,config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
    ],
  },
});

const askTheBookFlow = ai.defineFlow(
  {
    name: 'askTheBookFlow',
    inputSchema: AskTheBookInputSchema,
    outputSchema: AskTheBookOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
