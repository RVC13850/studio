// src/app/api/upload/route.ts
import { promises as fs } from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

function sanitizeSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const title = formData.get('title') as string | null;
    const author = formData.get('author') as string | null;

    if (!file || !title || !author) {
      return NextResponse.json({ success: false, error: 'Missing file, title, or author' }, { status: 400 });
    }

    const slug = sanitizeSlug(title);
    const booksDir = path.join(process.cwd(), 'books');
    const filePath = path.join(booksDir, `${slug}.txt`);
    
    // Ensure the books directory exists
    await fs.mkdir(booksDir, { recursive: true });

    const fileContent = await file.text();
    await fs.writeFile(filePath, fileContent, 'utf-8');

    return NextResponse.json({ success: true, slug: slug });
  } catch (error) {
    console.error('Upload failed:', error);
    return NextResponse.json({ success: false, error: 'Server error during upload' }, { status: 500 });
  }
}
