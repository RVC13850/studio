'use client';

import { MainLayoutClient } from './main-layout-client';
import { getBooks, addBook, deleteBook, type Book } from '@/lib/books';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export function MainLayout({ children }: { children: React.ReactNode }) {
  const [books, setBooks] = useState<Book[]>([]);
  const router = useRouter();

  useEffect(() => {
    setBooks(getBooks());
  }, []);

  const handleBookUploaded = (newBook: Book) => {
    addBook(newBook);
    setBooks(getBooks());
  };
  
  const handleBookDeleted = (slug: string) => {
    deleteBook(slug);
    setBooks(getBooks());
    router.refresh();
  };

  return <MainLayoutClient books={books} onBookUploaded={handleBookUploaded} onBookDeleted={handleBookDeleted}>{children}</MainLayoutClient>;
}
