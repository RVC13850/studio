'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from '@/components/ui/carousel';
import { useHotkeys } from 'react-hotkeys-hook';
import { cn } from '@/lib/utils';
import { Card } from './ui/card';

interface Page {
  content: string;
}

export function BookReader({ content }: { content: string }) {
  const [pages, setPages] = useState<Page[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [isClient, setIsClient] = useState(false);
  const [api, setApi] = useState<CarouselApi>();

  const paginatorRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const contentCache = useRef('');

  useEffect(() => setIsClient(true), []);
  
  const paginate = useCallback(() => {
    if (!paginatorRef.current || !contentRef.current || !content || content === contentCache.current) {
      return;
    }

    const paginator = paginatorRef.current;
    const pageHeight = paginator.clientHeight;
    
    if (pageHeight === 0) {
        // Retry if the container isn't rendered yet
        setTimeout(paginate, 50);
        return;
    }
    
    contentRef.current.innerHTML = content;
    contentCache.current = content;

    const newPages: Page[] = [];
    let remainingContent = content.trim();

    while (remainingContent.length > 0) {
      let low = 0;
      let high = remainingContent.length;
      let bestFit = 0;

      while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        paginator.innerHTML = remainingContent.substring(0, mid);

        if (paginator.scrollHeight > pageHeight) {
          high = mid - 1;
        } else {
          bestFit = mid;
          low = mid + 1;
        }
      }

      // Ensure we don't get stuck in an infinite loop
      if (bestFit === 0) bestFit = remainingContent.length;
      
      // Try to break at a space
      let splitIndex = bestFit;
      if (splitIndex < remainingContent.length) {
        const chunk = remainingContent.substring(0, splitIndex);
        const lastSpace = chunk.lastIndexOf(' ');
        if (lastSpace > 0) {
            splitIndex = lastSpace + 1;
        }
      }
      
      newPages.push({ content: remainingContent.substring(0, splitIndex).trim() });
      remainingContent = remainingContent.substring(splitIndex).trim();
    }
    
    paginator.innerHTML = '';
    setPages(newPages);
  }, [content]);


  useEffect(() => {
    if (!isClient) return;

    const resizeObserver = new ResizeObserver(() => {
      paginate();
    });

    if (paginatorRef.current) {
      resizeObserver.observe(paginatorRef.current);
    }
    
    paginate();

    return () => {
      resizeObserver.disconnect();
    };
  }, [isClient, paginate]);


  useEffect(() => {
    if (!api) return;
    api.on('select', () => setCurrentPage(api.selectedScrollSnap()));
  }, [api]);


  useHotkeys('arrow-right', () => api?.scrollNext(), [api]);
  useHotkeys('arrow-left', () => api?.scrollPrev(), [api]);


  if (!isClient) {
    return (
      <>
        <div className="fixed -z-10 opacity-0 pointer-events-none w-full max-w-xl h-[80vh]">
            <div ref={paginatorRef} className="book-content-page h-full overflow-y-hidden">
                <div ref={contentRef} />
            </div>
        </div>

        <div className="flex justify-center items-center h-[80vh]">
          <p>Loading book...</p>
        </div>
      </>
    );
  }

  if (pages.length === 0) {
     return (
        <>
            <div className="fixed -z-10 opacity-0 pointer-events-none w-full max-w-xl h-[80vh]">
                <div ref={paginatorRef} className="book-content-page h-full overflow-y-hidden">
                    <div ref={contentRef} />
                </div>
            </div>
            <div className="flex justify-center items-center h-[80vh]">
                <p>Loading book...</p>
            </div>
        </>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <Carousel setApi={setApi} className="w-full max-w-4xl" opts={{
        align: "start",
      }}>
        <CarouselContent className="book-container">
          {pages.map((page, i) => (
            <CarouselItem key={i} className="basis-full">
              <div className="book p-4">
                  <div className="page relative">
                      <Card className="h-[80vh] overflow-auto">
                          <div className="book-content-page">
                              {page.content}
                          </div>
                      </Card>
                  </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className="flex justify-center items-center gap-4 mt-4">
            <CarouselPrevious />
            <span className="text-sm text-muted-foreground">
            Page {pages.length > 0 ? currentPage + 1 : 0} of {pages.length}
            </span>
            <CarouselNext />
        </div>
      </Carousel>
    </div>
  );
}
