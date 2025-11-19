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
      setTimeout(paginate, 50);
      return;
    }

    const newPages: Page[] = [];
    let remainingContent = content;

    while (remainingContent.length > 0) {
      contentEl.textContent = remainingContent;
      
      // If content fits on one page, we're done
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
        
        // Only break at word boundary if we're not too far back
        if (breakPoint > splitIndex * 0.8) {
          splitIndex = breakPoint + 1;
        }
      }

      // Prevent infinite loop with very small pages
      if (splitIndex === 0) {
        splitIndex = Math.min(100, remainingContent.length);
      }

      newPages.push({ content: remainingContent.substring(0, splitIndex) });
      remainingContent = remainingContent.substring(splitIndex).trim();
    }

    setPages(newPages.length > 0 ? newPages : [{ content }]);
    contentCache.current = content;
  }, [content]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;
    
    // Only repaginate if content actually changed
    if (contentCache.current === content && pages.length > 0) return;

    const timer = setTimeout(paginate, 100);
    const handleResize = () => {
      contentCache.current = ''; // Force repagination on resize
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
        {/* Hidden container for pagination measurement - must be in the DOM to measure */}
        <div ref={paginatorRef} className="fixed top-0 left-[-9999px] w-[50vw] p-8 box-border">
          <div ref={columnRef} className="h-[calc(80vh-4rem)] overflow-hidden book-content-page !p-0">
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
      {/* Hidden container for pagination measurement */}
       <div ref={paginatorRef} className="fixed top-0 left-[-9999px] w-[50vw] p-8 box-border">
         <div ref={columnRef} className="h-[calc(80vh-4rem)] overflow-hidden book-content-page !p-0">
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
                <div className="bg-card text-card-foreground shadow-lg h-[80vh] overflow-y-auto">
                  <div className="book-content-page whitespace-pre-wrap p-8">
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
