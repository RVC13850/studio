'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

export function BookReader({
  content,
  bookSlug,
  isUploaded,
}: {
  content: string;
  bookSlug: string;
  isUploaded: boolean;
}) {
  const [bookContent, setBookContent] = useState(content);

  useEffect(() => {
    if (isUploaded) {
      const uploadedContent = (window as any).uploadedBooksContent?.get(bookSlug);
      if (uploadedContent) {
        setBookContent(uploadedContent);
      } else {
        setBookContent("Could not load content for this uploaded book.");
      }
    } else {
      setBookContent(content);
    }
  }, [bookSlug, isUploaded, content]);

  return (
    <Card className="h-[80vh] shadow-lg">
      <ScrollArea className="h-full">
        <CardContent className="p-6 md:p-8">
          <div className="prose dark:prose-invert max-w-none whitespace-pre-wrap leading-relaxed">
            {bookContent}
          </div>
        </CardContent>
      </ScrollArea>
    </Card>
  );
}
