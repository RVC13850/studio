'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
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

  const paginate = useCallback(() => {
    if (!paginatorRef.current) return;

    const paginator = paginatorRef.current;
    const contentContainer = paginator.querySelector('.content-to-paginate');

    if (!contentContainer) return;
    
    // Reset existing content
    contentContainer.innerHTML = content;

    const availableHeight = paginator.clientHeight - 8; // a little padding
    const availableWidth = paginator.clientWidth;

    const newPages: Page[] = [];
    let remainingContent = contentContainer.cloneNode(true) as HTMLElement;
    
    while (remainingContent.childNodes.length > 0) {
      const pageContentContainer = document.createElement('div');
      pageContentContainer.style.width = `${availableWidth}px`;
      pageContentContainer.style.height = `${availableHeight}px`;

      let currentHeight = 0;
      const nodesToRemove: ChildNode[] = [];
      
      remainingContent.childNodes.forEach((node) => {
        const tempContainer = pageContentContainer.cloneNode(true) as HTMLElement;
        tempContainer.appendChild(node.cloneNode(true));
        
        // This is a simplification; accurate measurement is complex.
        // We estimate based on line breaks. A more robust solution might use Range.
        const nodeText = (node.textContent || '');
        const lines = (nodeText.match(/\n/g) || []).length + 1;
        const estimatedHeight = lines * 20; // Assume line height

        if (currentHeight + estimatedHeight <= availableHeight) {
            pageContentContainer.appendChild(node.cloneNode(true));
            currentHeight += estimatedHeight;
            nodesToRemove.push(node);
        }
      });
      
      if (pageContentContainer.childNodes.length === 0 && remainingContent.childNodes.length > 0) {
          // Force at least one node to prevent infinite loops on large elements
          pageContentContainer.appendChild(remainingContent.childNodes[0].cloneNode(true));
          nodesToRemove.push(remainingContent.childNodes[0]);
      }

      newPages.push({ content: pageContentContainer.innerHTML });
      
      // A new remainingContent without the nodes we just added to a page
      const nextRemainingContent = document.createElement('div');
      let foundFirstNode = false;
       remainingContent.childNodes.forEach(node => {
        if (!nodesToRemove.includes(node)) {
            nextRemainingContent.appendChild(node.cloneNode(true));
        }
      });
      remainingContent = nextRemainingContent;

      if (nodesToRemove.length === 0 && remainingContent.childNodes.length > 0) {
         // Failsafe to prevent infinite loops
         console.warn("Book pagination stalled. Displaying remaining content on last page.");
         newPages[newPages.length - 1].content += remainingContent.innerHTML;
         break;
      }
    }

    setPages(newPages.length > 0 ? newPages : [{content: content}]);
  }, [content]);

  useEffect(() => {
    setIsClient(true);
    paginate();
    window.addEventListener('resize', paginate);
    return () => window.removeEventListener('resize', paginate);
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
    <div ref={paginatorRef} className="absolute inset-0 opacity-0 pointer-events-none -z-10">
        <div className="book-content-page content-to-paginate whitespace-pre-wrap"></div>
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
                  <div className="book-content-page" dangerouslySetInnerHTML={{ __html: page.content }} />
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
