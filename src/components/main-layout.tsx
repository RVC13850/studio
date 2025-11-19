'use client';

import { MainLayoutClient } from './main-layout-client';
import { getBooks, type Book } from '@/lib/books';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export function MainLayout({ children }: { children: React.ReactNode }) {
  const [books, setBooks] = useState<Book[]>([]);
  const router = useRouter();

  useEffect(() => {
    setBooks(getBooks());
  }, []);

  const handleBookUploaded = (newBook: Book) => {
    const updatedBooks = [...books, newBook];
    (getBooks as any)._books = updatedBooks;
    setBooks(updatedBooks);
  };
  
  const handleBookDeleted = (slug: string) => {
    const updatedBooks = books.filter((book) => book.slug !== slug);
    (getBooks as any)._books = updatedBooks;
    setBooks(updatedBooks);
  };

  return <MainLayoutClient books={books} onBookUploaded={handleBookUploaded} onBookDeleted={handleBookDeleted}>{children}</MainLayoutClient>;
}
