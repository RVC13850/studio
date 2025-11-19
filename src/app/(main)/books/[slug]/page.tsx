import { getBookWithCover } from '@/lib/books';
import { notFound } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { AskTheBookForm } from './components';
import Image from 'next/image';
import { promises as fs } from 'fs';
import path from 'path';
import { ScrollArea } from '@/components/ui/scroll-area';

export default async function BookPage({
  params,
}: {
  params: { slug: string };
}) {
  const book = getBookWithCover(params.slug);

  if (!book) {
    notFound();
  }

  const filePath = path.join(process.cwd(), 'books', `${book.slug}.txt`);
  let bookContent = '';
  try {
    bookContent = await fs.readFile(filePath, 'utf-8');
  } catch (error) {
    console.error('Failed to read book content:', error);
    // You might want to show an error in the UI
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Card className="overflow-hidden shadow-lg">
        <div className="grid grid-cols-1 md:grid-cols-4">
          <div className="relative h-48 md:h-auto">
            {book.cover && (
              <Image
                src={book.cover.imageUrl}
                alt={`Cover of ${book.title}`}
                fill
                className="object-cover"
                data-ai-hint={book.cover.imageHint}
              />
            )}
          </div>
          <div className="md:col-span-3">
            <CardHeader>
              <CardTitle className="font-headline text-3xl">
                {book.title}
              </CardTitle>
              <CardDescription className="text-lg">
                {book.author}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{book.description}</p>
            </CardContent>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <AskTheBookForm bookSlug={book.slug} />
        </div>
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Book Content</CardTitle>
              <CardDescription>Read the full text of the book below.</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[70vh] rounded-md border p-4">
                <div className="prose prose-sm max-w-none dark:prose-invert whitespace-pre-wrap">
                  {bookContent}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
