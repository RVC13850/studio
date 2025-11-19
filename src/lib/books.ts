import { PlaceHolderImages, type ImagePlaceholder } from './placeholder-images';

export type Book = {
  slug: string;
  title: string;
  author: string;
  coverImageId: string;
  chapters: number;
  description: string;
  isUploaded?: boolean;
};

// This will be treated as a mutable in-memory store.
const initialBooksData: Book[] = [
  {
    slug: 'frankenstein',
    title: 'The Silent Kingdom: A Journey into Marine Biology',
    author: 'Dr. Anya Sharma',
    coverImageId: 'cosmic-acorn-cover',
    chapters: 6,
    description: 'An exploration of the diverse ecosystems and fascinating creatures that inhabit our oceans.',
    isUploaded: false,
  },
  {
    slug: 'pride-and-prejudice',
    title: 'The Digital Frontier: A History of the World Wide Web',
    author: 'Prof. Ken Jennings',
    coverImageId: 'great-gruyere-cover',
    chapters: 6,
    description: 'From its academic origins to the social media titans, a history of the technology that changed the world.',
    isUploaded: false,
  },
  {
    slug: 'the-azure-abyss',
    title: 'The Azure Abyss & The Star-Strewn Sea',
    author: 'Dr. Evelyn Reed',
    coverImageId: 'azure-abyss-cover',
    chapters: 6,
    description: 'A comparative study of Earth\'s deep oceans and the potential liquid oceans of exoplanets and moons.',
    isUploaded: false,
  },
  {
    slug: 'celestial-symphony',
    title: 'Celestial Symphony: The Physics of the Cosmos',
    author: 'Dr. Alistair Finch',
    coverImageId: 'celestial-symphony-cover',
    chapters: 6,
    description: 'An exploration into the fundamental forces and structures that govern our universe, from planets to galaxies.',
    isUploaded: false,
  },
  {
    slug: 'newtonian-motion',
    title: 'The Clockwork Universe: An Introduction to Newtonian Motion',
    author: 'Dr. Eleanor Vance',
    coverImageId: 'newtonian-motion-cover',
    chapters: 6,
    description: 'A clear and concise explanation of the fundamental laws of motion that govern our everyday world.',
    isUploaded: false,
  }
];

// This is a hack to allow mutation for the purpose of this demo app
// In a real app, you would use a database.
if (typeof (global as any).booksData === 'undefined') {
  (global as any).booksData = initialBooksData;
}

const booksData: Book[] = (global as any).booksData;

export function getBooks(): Book[] {
  return (global as any).booksData;
}

export function addBook(book: Book) {
  (global as any).booksData.push(book);
}

export function deleteBook(slug: string) {
    const books = getBooks();
    const bookIndex = books.findIndex((book) => book.slug === slug);
    if (bookIndex !== -1) {
        books.splice(bookIndex, 1);
    }
}

export function getBookBySlug(slug: string): Book | undefined {
  return getBooks().find((book) => book.slug === slug);
}

export function getBookWithCover(slug: string): (Book & { cover: ImagePlaceholder | undefined }) | undefined {
    const book = getBookBySlug(slug);
    if (!book) return undefined;

    const cover = PlaceHolderImages.find(img => img.id === book.coverImageId);
    return { ...book, cover };
}
