'use client';

import { MainLayoutClient } from './main-layout-client';
import { getBooks, addBook, deleteBook, type Book } from '@/lib/books';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

if (typeof window !== 'undefined') {
  if (!(window as any).uploadedBooksContent) {
    (window as any).uploadedBooksContent = new Map<string, string>();
  }
}

export function MainLayout({ children }: { children: React.ReactNode }) {
  const [books, setBooks] = useState<Book[]>([]);
  const router = useRouter();

  useEffect(() => {
    setBooks(getBooks());
  }, []);

  const handleBookUploaded = (newBook: Book, content: string) => {
    addBook(newBook);
    (window as any).uploadedBooksContent.set(newBook.slug, content);
    setBooks(getBooks());
  };
  
  const handleBookDeleted = (slug: string) => {
    deleteBook(slug);
    (window as any).uploadedBooksContent.delete(slug);
    setBooks(getBooks());
    router.refresh();
  };

  return <MainLayoutClient books={books} onBookUploaded={handleBookUploaded} onBookDeleted={handleBookDeleted}>{children}</MainLayoutClient>;
}
