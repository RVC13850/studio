'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { useHotkeys } from 'react-hotkeys-hook';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from '@/components/ui/carousel';

interface Page {
  content: string;
}

export function BookReader({ content }: { content: string }) {
  const [pages, setPages] = useState<Page[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [isClient, setIsClient] = useState(false);
  const [api, setApi] = useState<CarouselApi>();

  const paginatorRef = useRef<HTMLDivElement>(null);
  const columnRef = useRef<HTMLDivElement>(null);
  const contentCache = useRef<string>('');

  const paginate = useCallback(() => {
    if (!columnRef.current || !content) return;

    const column = columnRef.current;
    const contentEl = column.querySelector('.content-to-paginate') as HTMLElement;
    if (!contentEl) return;

    const columnHeight = column.clientHeight;
    if (columnHeight === 0) {
      // Retry if dimensions aren't ready
      setTimeout(paginate, 100);
      return;
    }

    const newPages: Page[] = [];
    let remainingContent = content;

    while (remainingContent.length > 0) {
      contentEl.textContent = remainingContent;
      
      if (contentEl.scrollHeight <= columnHeight) {
        newPages.push({ content: remainingContent });
        break;
      }

      let low = 0;
      let high = remainingContent.length;
      let bestFit = 0;

      // Binary search to find maximum content that fits
      while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        contentEl.textContent = remainingContent.substring(0, mid);
        
        if (contentEl.scrollHeight > columnHeight) {
          high = mid - 1;
        } else {
          bestFit = mid;
          low = mid + 1;
        }
      }

      // Break at word boundary for better readability
      let splitIndex = bestFit;
      if (splitIndex > 0 && splitIndex < remainingContent.length) {
        const chunk = remainingContent.substring(0, splitIndex);
        const lastSpace = chunk.lastIndexOf(' ');
        const lastNewline = chunk.lastIndexOf('\n');
        const breakPoint = Math.max(lastSpace, lastNewline);
        
        if (breakPoint > -1 && splitIndex - breakPoint < 100) {
           splitIndex = breakPoint + 1;
        }
      }

      if (splitIndex === 0 && remainingContent.length > 0) {
        // If we can't fit anything, force a split to avoid an infinite loop
        splitIndex = 1;
        let tempContent = remainingContent.substring(0, splitIndex);
        contentEl.textContent = tempContent;
        while(contentEl.scrollHeight > columnHeight && splitIndex > 1) {
            splitIndex--;
            tempContent = remainingContent.substring(0, splitIndex);
            contentEl.textContent = tempContent;
        }
        if (splitIndex === 0) splitIndex = 1; // Failsafe
      }


      newPages.push({ content: remainingContent.substring(0, splitIndex) });
      remainingContent = remainingContent.substring(splitIndex);
    }
    
    // Clear the measuring element
    contentEl.textContent = "";

    setPages(newPages.length > 0 ? newPages : [{ content: 'This book appears to be empty.' }]);
    contentCache.current = content;
  }, [content]);


  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;
    
    if (contentCache.current === content && pages.length > 0) return;

    const timer = setTimeout(paginate, 100);
    const handleResize = () => {
      contentCache.current = ''; 
      paginate();
    };

    window.addEventListener('resize', handleResize);
    
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, [isClient, content, paginate, pages.length]);

  useEffect(() => {
    if (!api) return;
    api.on('select', () => setCurrentPage(api.selectedScrollSnap()));
  }, [api]);

  const handleNextPage = useCallback(() => {
    if (api) api.scrollNext();
  }, [api]);

  const handlePrevPage = useCallback(() => {
    if (api) api.scrollPrev();
  }, [api]);

  useHotkeys('right', handleNextPage, [handleNextPage]);
  useHotkeys('left', handlePrevPage, [handlePrevPage]);

  if (!isClient || pages.length === 0) {
    return (
      <>
        <div ref={paginatorRef} aria-hidden="true" className="fixed top-0 left-[-9999px] opacity-0 pointer-events-none">
          <div ref={columnRef} className="h-[calc(80vh-4rem)] w-[calc(50vw-4rem)] md:w-[calc(50vw-5rem)] lg:w-[calc(50vw-6rem)] book-content-page !p-0">
             <div className="content-to-paginate whitespace-pre-wrap" />
          </div>
        </div>
        <div className="flex justify-center items-center h-96">
          <p>Loading book...</p>
        </div>
      </>
    );
  }

  const numPages = pages.length;

  return (
    <>
      <div ref={paginatorRef} aria-hidden="true" className="fixed top-0 left-[-9999px] opacity-0 pointer-events-none">
          <div ref={columnRef} className="h-[calc(80vh-8rem)] w-[calc(50vw-4rem)] md:w-[calc(50vw-5rem)] lg:w-[calc(50vw-6rem)] book-content-page !p-0">
             <div className="content-to-paginate whitespace-pre-wrap" />
          </div>
       </div>

      <div className="w-full book-container">
        <Carousel setApi={setApi} className="w-full">
          <CarouselContent className="book">
            {pages.map((page, index) => (
              <CarouselItem 
                key={index} 
                className={cn(
                  "basis-full md:basis-1/2 p-0",
                  index > 0 && "md:border-l border-border"
                )}
              >
                <div className="bg-card text-card-foreground shadow-lg h-[80vh] overflow-hidden">
                  <div className="book-content-page whitespace-pre-wrap p-8 md:p-10 lg:p-12">
                    {page.content}
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="mt-4 flex justify-center items-center gap-4">
            <CarouselPrevious />
            <span className="text-sm text-muted-foreground">
              Page {currentPage + 1} of {numPages}
            </span>
            <CarouselNext />
          </div>
        </Carousel>
      </div>
    </>
  );
}
