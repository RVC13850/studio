'use client';

import { MainLayoutClient } from './main-layout-client';
import { getBooks, type Book } from '@/lib/books';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';

export function MainLayout({ children }: { children: React.ReactNode }) {
  const [books, setBooks] = useState<Book[]>([]);
  const pathname = usePathname();

  useEffect(() => {
    // getBooks is synchronous, but this prevents hydration mismatches
    // if it were to become async or rely on client-side state.
    setBooks(getBooks());
  }, []);
  
  // A key is used here to force a re-render of the sidebar when a new book is added.
  // This ensures the new book appears in the list.
  const [sidebarKey, setSidebarKey] = useState(Date.now());


  const handleBookUploaded = (newBook: Book) => {
    // Add the new book to the list held in memory
    const updatedBooks = [...books, newBook];
    // This is a bit of a hack, but we need to update the global `books` array
    // so that getBooks() will return the new book on subsequent navigations.
    // In a real app, this would be handled by a state management library.
    (getBooks as any)._books = updatedBooks;
    
    setBooks(updatedBooks);
    setSidebarKey(Date.now()); // Force re-render
  };

  return <MainLayoutClient key={sidebarKey} books={books} onBookUploaded={handleBookUploaded}>{children}</MainLayoutClient>;
}
