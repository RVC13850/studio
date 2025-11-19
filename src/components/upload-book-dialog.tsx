'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, FileText, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { type Book } from '@/lib/books';
import { useRouter } from 'next/navigation';

function sanitizeSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
}

export function UploadBookDialog({ onBookUploaded }: { onBookUploaded: (book: Book, content: string) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const router = useRouter();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type === 'text/plain') {
        setFile(selectedFile);
        if (!title) {
          setTitle(selectedFile.name.replace(/\.[^/.]+$/, ""));
        }
        setError(null);
      } else {
        setError('Please select a .txt file.');
        setFile(null);
      }
    }
  };

  const handleUpload = async () => {
    if (!file || !title || !author) {
      setError('Please fill out all fields and select a file.');
      return;
    }
    setError(null);
    setIsLoading(true);

    try {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        const slug = sanitizeSlug(title);
        
        const newBook: Book = {
          slug: slug,
          title,
          author,
          description: 'A newly uploaded book.',
          coverImageId: 'new-book-cover',
          chapters: 0, 
          isUploaded: true,
        };

        onBookUploaded(newBook, content);

        toast({
          title: 'Upload Successful',
          description: `"${title}" has been added to your library.`,
        });
        
        router.push(`/books/${slug}`);

        // Reset form and close dialog
        setFile(null);
        setTitle('');
        setAuthor('');
        if(fileInputRef.current) fileInputRef.current.value = '';
        setIsOpen(false);
        setIsLoading(false);
      };
      
      reader.onerror = () => {
        throw new Error('Failed to read the file.');
      };

      reader.readAsText(file);

    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) {
            setFile(null);
            setTitle('');
            setAuthor('');
            if(fileInputRef.current) fileInputRef.current.value = '';
            setError(null);
            setIsLoading(false);
        }
    }}>
      <DialogTrigger asChild>
        <Button className="w-full" variant="outline">
          <Upload className="mr-2" />
          Upload Book
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Upload a New Book</DialogTitle>
          <DialogDescription>
            Select a .txt file from your computer to add it to your library.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="title" className="text-right">
              Title
            </Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="col-span-3"
              placeholder="e.g., The Adventures of Tom Sawyer"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="author" className="text-right">
              Author
            </Label>
            <Input
              id="author"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="col-span-3"
              placeholder="e.g., Mark Twain"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="file-upload" className="text-right">
              File
            </Label>
            <div className='col-span-3'>
                <Input id="file-upload" type="file" accept=".txt" onChange={handleFileChange} className="hidden" ref={fileInputRef}/>
                <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                    <FileText className="mr-2" />
                    {file ? 'Change file' : 'Select .txt file'}
                </Button>
                {file && <p className="text-sm text-muted-foreground mt-2">{file.name}</p>}
            </div>
          </div>
          {error && <p className="text-sm font-medium text-destructive text-center col-span-4">{error}</p>}
        </div>
        <DialogFooter>
          <Button type="submit" onClick={handleUpload} disabled={isLoading || !file || !title || !author}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLoading ? 'Uploading...' : 'Upload'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
