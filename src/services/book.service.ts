import { prisma } from '../lib/prisma.js';
import type {
  Book,
  CreateBookInput,
  UpdateBookInput,
} from '../models/book.model.js';

export class BookService {
  public async getAllBooks(): Promise<Book[]> {
    return prisma.book.findMany({
      orderBy: { id: 'asc' },
    });
  }

  public async getBookById(id: number): Promise<Book | null> {
    return prisma.book.findUnique({
      where: { id },
    });
  }

  public async createBook(data: CreateBookInput): Promise<Book> {
    return prisma.book.create({
      data: {
        title: data.title,
        author: data.author,
        genre: data.genre,
        available: data.available ?? true,
      },
    });
  }

  public async updateBook(
    id: number,
    data: UpdateBookInput
  ): Promise<Book | null> {
    const existingBook = await prisma.book.findUnique({
      where: { id },
    });

    if (!existingBook) {
      return null;
    }

    return prisma.book.update({
      where: { id },
      data: {
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.author !== undefined ? { author: data.author } : {}),
        ...(data.genre !== undefined ? { genre: data.genre } : {}),
        ...(data.available !== undefined ? { available: data.available } : {}),
      },
    });
  }

  public async deleteBook(id: number): Promise<Book | null> {
    const existingBook = await prisma.book.findUnique({
      where: { id },
    });

    if (!existingBook) {
      return null;
    }

    return prisma.book.delete({
      where: { id },
    });
  }
}

export const bookService = new BookService();
