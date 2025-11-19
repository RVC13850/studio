'use client';

import * as React from 'react';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuAction,
  SidebarProvider,
  SidebarTrigger,
  SidebarSeparator,
  SidebarInset,
} from '@/components/ui/sidebar';
import Link from 'next/link';
import { type Book } from '@/lib/books';
import { usePathname, useRouter } from 'next/navigation';
import { Logo } from './logo';
import { Library, Book as BookIcon, Trash2 } from 'lucide-react';
import { UploadBookDialog } from './upload-book-dialog';

export function MainLayoutClient({
  children,
  books,
  onBookUploaded,
  onBookDeleted,
}: {
  children: React.ReactNode;
  books: Book[];
  onBookUploaded: (book: Book, content: string) => void;
  onBookDeleted: (slug: string) => void;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleDelete = (slug: string) => {
    onBookDeleted(slug);
    if (pathname === `/books/${slug}`) {
      router.push('/');
    }
  };

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <Logo />
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                isActive={pathname === '/'}
                tooltip="Home"
              >
                <Link href="/">
                  <Library />
                  <span>Library Home</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <SidebarSeparator />
          <div className="p-2">
            <UploadBookDialog onBookUploaded={onBookUploaded} />
          </div>
          <SidebarMenu>
            {books.map((book) => (
              <SidebarMenuItem key={book.slug}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === `/books/${book.slug}`}
                  tooltip={book.title}
                >
                  <Link href={`/books/${book.slug}`}>
                    <BookIcon />
                    <span>{book.title}</span>
                  </Link>
                </SidebarMenuButton>
                {book.isUploaded && (
                  <SidebarMenuAction
                    showOnHover
                    onClick={() => handleDelete(book.slug)}
                    aria-label="Delete book"
                  >
                    <Trash2 />
                  </SidebarMenuAction>
                )}
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <div className="p-4 md:p-6 lg:p-8">
          <div className="md:hidden mb-4">
            <SidebarTrigger />
          </div>
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
