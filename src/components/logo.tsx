import { BookHeart } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 text-lg font-bold text-foreground',
        className
      )}
    >
      <BookHeart className="h-6 w-6 text-primary" />
      <span className="font-headline text-xl">Literary Lens</span>
    </div>
  );
}
