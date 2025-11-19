'use client';

import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

export function BookReader({ content }: { content: string }) {
  return (
    <Card className="h-[80vh] shadow-lg">
      <ScrollArea className="h-full">
        <CardContent className="p-6 md:p-8">
          <div className="prose dark:prose-invert max-w-none whitespace-pre-wrap leading-relaxed">
            {content}
          </div>
        </CardContent>
      </ScrollArea>
    </Card>
  );
}
