import { getBookWithCover } from '@/lib/books';
import { notFound } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AskTheBookForm } from './components';
import Image from 'next/image';
import { MessageCircle, BookOpen } from 'lucide-react';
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
    <div className="mx-auto max-w-4xl space-y-8">
      <Card className="overflow-hidden shadow-lg">
        <div className="grid grid-cols-1 md:grid-cols-3">
          <div className="relative h-64 md:h-auto">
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
          <div className="md:col-span-2">
            <CardHeader>
              <CardTitle className="font-headline text-4xl">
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

      <Tabs defaultValue="ask" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="ask">
            <MessageCircle className="mr-2 h-4 w-4" />
            Ask the Book
          </TabsTrigger>
          <TabsTrigger value="read">
            <BookOpen className="mr-2 h-4 w-4" />
            Read Book
          </TabsTrigger>
        </TabsList>
        <TabsContent value="ask" className="mt-6">
          <AskTheBookForm bookSlug={book.slug} />
        </TabsContent>
        <TabsContent value="read" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Book Content</CardTitle>
              <CardDescription>Read the full text of the book below.</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[60vh] rounded-md border p-4">
                <div className="prose prose-sm max-w-none dark:prose-invert whitespace-pre-wrap">
                  {bookContent}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
