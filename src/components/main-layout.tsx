'use client';

import * as React from 'react';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import Link from 'next/link';
import { getBooks, type Book } from '@/lib/books';
import { usePathname } from 'next/navigation';
import { Logo } from './logo';
import { Library, Book as BookIcon, Upload } from 'lucide-react';
import { Button } from './ui/button';

export function MainLayout({ children }: { children: React.ReactNode }) {
  const books = getBooks();
  const pathname = usePathname();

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
            <Button className="w-full" variant="outline" disabled>
              <Upload className="mr-2" />
              Upload Book
            </Button>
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
