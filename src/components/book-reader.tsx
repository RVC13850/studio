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
  const [pages, setPages] = useState<Page[]>([{ content: '' }]);
  const [currentPage, setCurrentPage] = useState(0);
  const [isClient, setIsClient] = useState(false);
  const [api, setApi] = useState<CarouselApi>();

  const paginatorRef = useRef<HTMLDivElement>(null);
  const columnRef = useRef<HTMLDivElement>(null);

  const paginate = useCallback(() => {
    if (!columnRef.current) return;

    const column = columnRef.current;
    const contentEl = column.querySelector('.content-to-paginate') as HTMLElement;
    if (!contentEl) return;

    contentEl.innerHTML = content; // Put the full content in

    const columnHeight = column.clientHeight;
    if (columnHeight === 0) return;

    const newPages: Page[] = [];
    let currentContent = content;

    while (currentContent.length > 0) {
        contentEl.innerHTML = currentContent;
        let low = 0;
        let high = currentContent.length;
        let bestFit = 0;

        // Binary search to find the right amount of text for one page
        while (low <= high) {
            const mid = Math.floor((low + high) / 2);
            contentEl.innerHTML = currentContent.substring(0, mid);
            if (contentEl.scrollHeight > columnHeight) {
                high = mid - 1;
            } else {
                bestFit = mid;
                low = mid + 1;
            }
        }
        
        // Try to break at a word boundary
        let splitIndex = bestFit;
        if (splitIndex < currentContent.length) {
            const lastSpace = currentContent.substring(0, splitIndex).lastIndexOf(' ');
            if (lastSpace > -1 && currentContent.length - splitIndex < 100) { // Don't create tiny last pages
                 splitIndex = lastSpace;
            }
        }


        newPages.push({ content: currentContent.substring(0, splitIndex) });
        currentContent = currentContent.substring(splitIndex).trim();
    }

    setPages(newPages.length > 0 ? newPages : [{content}]);

  }, [content]);


  useEffect(() => {
    setIsClient(true);
    // Initial pagination might run before layout is final.
    // A timeout helps ensure the dimensions are correct.
    const timer = setTimeout(paginate, 100);
    window.addEventListener('resize', paginate);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', paginate);
    };
  }, [paginate]);


  useEffect(() => {
    if (!api) return;
    api.on('select', () => setCurrentPage(api.selectedScrollSnap()));
  }, [api]);

  const numPages = pages.length;

  const handleNextPage = () => {
    if (api) api.scrollNext();
  };

  const handlePrevPage = () => {
    if (api) api.scrollPrev();
  };

  useHotkeys('arrow-right', handleNextPage);
  useHotkeys('arrow-left', handlePrevPage);

  if (!isClient) {
    return (
      <div className="flex justify-center items-center h-96">
        <p>Loading book...</p>
      </div>
    );
  }

  // Hidden container for pagination measurement
  const Paginator = () => (
     <div ref={paginatorRef} className="absolute top-0 left-0 opacity-0 pointer-events-none -z-10 h-full">
      <div ref={columnRef} className="book-content-page h-full w-[50vw]">
        <div className="content-to-paginate whitespace-pre-wrap"></div>
      </div>
    </div>
  );

  return (
    <>
      <Paginator />
      <div className="w-full book-container">
        <Carousel setApi={setApi} className="w-full">
          <CarouselContent className='book'>
            {pages.map((page, index) => (
              <CarouselItem key={index} className={cn("basis-full md:basis-1/2 p-0", index > 0 && "md:border-l border-border")}>
                 <div
                  className={cn(
                    'bg-card text-card-foreground shadow-lg h-[80vh] overflow-y-auto relative'
                  )}
                >
                  <div className="book-content-page whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: page.content }} />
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
