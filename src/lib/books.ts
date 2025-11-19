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
    title: 'The Cosmic Acorn',
    author: 'A.I. Generated',
    coverImageId: 'cosmic-acorn-cover',
    chapters: 2,
    description: 'A hyper-dimensional squirrel and his jam sidekick explore the galaxy.',
  },
  {
    slug: 'pride-and-prejudice',
    title: 'The Case of the Great Gruyere',
    author: 'A.I. Generated',
    coverImageId: 'great-gruyere-cover',
    chapters: 2,
    description: 'A hardboiled mouse detective tackles his cheesiest case yet.',
  },
  {
    slug: 'the-azure-abyss',
    title: 'The Azure Abyss & The Star-Strewn Sea',
    author: 'Dr. Evelyn Reed',
    coverImageId: 'azure-abyss-cover',
    chapters: 2,
    description: 'A comparative study of Earth\'s deep oceans and the potential liquid oceans of exoplanets and moons.',
  },
  {
    slug: 'celestial-symphony',
    title: 'Celestial Symphony: The Physics of Astrological Harmonics',
    author: 'Dr. Alistair Finch',
    coverImageId: 'celestial-symphony-cover',
    chapters: 2,
    description: 'An exploration into the mathematical patterns of the cosmos and their theoretical intersection with astrological principles.',
  }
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
