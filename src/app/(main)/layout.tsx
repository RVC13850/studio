'use client';
import { useState } from 'react';
import { MainLayoutClient } from '@/components/main-layout-client';
import { getBooks, type Book } from '@/lib/books';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const initialBooks = getBooks();
  const [books, setBooks] = useState<Book[]>(initialBooks);

  const handleBookUploaded = (newBook: Book) => {
    setBooks((prevBooks) => [...prevBooks, newBook]);
  };
  
  return <MainLayoutClient books={books} onBookUploaded={handleBookUploaded}>{children}</MainLayoutClient>;
}
