import { getBookWithCover, getBookBySlug } from '@/lib/books';
import { notFound } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import Image from 'next/image';
import { promises as fs } from 'fs';
import path from 'path';
import { BookReader } from '@/components/book-reader';

export default async function BookPage({
  params,
}: {
  params: { slug: string };
}) {
  const book = getBookWithCover(params.slug);

  if (!book) {
    notFound();
  }

  let bookContent = '';
  
  if (book.isUploaded) {
    // For uploaded books, we need to get content from client-side state.
    // This component is a Server Component, so we can't access window.
    // We will handle content loading on the client in BookReader.
  } else {
    // For pre-existing books, read from the file system.
    const filePath = path.join(process.cwd(), 'books', `${book.slug}.txt`);
    try {
      bookContent = await fs.readFile(filePath, 'utf-8');
    } catch (error) {
      console.error('Failed to read book content:', error);
      bookContent = "This book could not be loaded. Please try again later.";
    }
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

      <BookReader content={bookContent} bookSlug={book.slug} isUploaded={!!book.isUploaded} />
    </div>
  );
}
