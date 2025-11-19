import { PlaceHolderImages, type ImagePlaceholder } from './placeholder-images';

export type Book = {
  slug: string;
  title: string;
  author: string;
  coverImageId: string;
  chapters: number;
  description: string;
};

export const books: Book[] = [
  {
    slug: 'frankenstein',
    title: 'Frankenstein',
    author: 'Mary Shelley',
    coverImageId: 'frankenstein-cover',
    chapters: 2, // Simplified for demo
    description: 'A scientist creates a sapient creature in an unorthodox scientific experiment.',
  },
  {
    slug: 'pride-and-prejudice',
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    coverImageId: 'pride-and-prejudice-cover',
    chapters: 2, // Simplified for demo
    description: 'The story of Elizabeth Bennet, who deals with issues of manners, upbringing, morality, education, and marriage.',
  },
];

export function getBooks(): Book[] {
  return books;
}

export function getBookBySlug(slug: string): Book | undefined {
  return books.find((book) => book.slug === slug);
}

export function getBookWithCover(slug: string): (Book & { cover: ImagePlaceholder | undefined }) | undefined {
    const book = getBookBySlug(slug);
    if (!book) return undefined;

    const cover = PlaceHolderImages.find(img => img.id === book.coverImageId);
    return { ...book, cover };
}
