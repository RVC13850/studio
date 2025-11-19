import { promises as fs } from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { getBookBySlug } from '@/lib/books';

export async function DELETE(
  request: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const slug = params.slug;
    const book = getBookBySlug(slug);

    // Basic security: only allow deleting uploaded books
    if (!book || !book.isUploaded) {
      return NextResponse.json({ success: false, error: 'Book not found or is not deletable' }, { status: 404 });
    }

    const booksDir = path.join(process.cwd(), 'books');
    const filePath = path.join(booksDir, `${slug}.txt`);
    
    await fs.unlink(filePath);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete failed:', error);
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return NextResponse.json({ success: false, error: 'File not found' }, { status: 404 });
    }
    return NextResponse.json({ success: false, error: 'Server error during deletion' }, { status: 500 });
  }
}
