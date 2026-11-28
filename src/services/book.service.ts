import type {
  Book,
  CreateBookInput,
  UpdateBookInput,
} from '../models/book.model.js';

class BookService {
  private books: Book[] = [
    {
      id: 1,
      title: 'Clean Code',
      author: 'Robert C. Martin',
      genre: 'Software Engineering',
      available: true,
    },
    {
      id: 2,
      title: 'The Pragmatic Programmer',
      author: 'Andrew Hunt & David Thomas',
      genre: 'Software Engineering',
      available: true,
    },
    {
      id: 3,
      title: 'Designing Data-Intensive Applications',
      author: 'Martin Kleppmann',
      genre: 'Distributed Systems',
      available: false,
    },
    {
      id: 4,
      title: 'Refactoring',
      author: 'Martin Fowler',
      genre: 'Software Architecture',
      available: true,
    },
  ];

  private nextId: number = 5;

  public getAllBooks(): Book[] {
    return [...this.books];
  }

  public getBookById(id: number): Book | undefined {
    return this.books.find((book) => book.id === id);
  }

  public createBook(data: CreateBookInput): Book {
    const newBook: Book = {
      id: this.nextId++,
      title: data.title,
      author: data.author,
      genre: data.genre,
      available: data.available ?? true,
    };
    this.books.push(newBook);
    return newBook;
  }

  public updateBook(id: number, data: UpdateBookInput): Book | undefined {
    const bookIndex = this.books.findIndex((book) => book.id === id);
    if (bookIndex === -1) {
      return undefined;
    }

    const existingBook = this.books[bookIndex];
    if (!existingBook) {
      return undefined;
    }

    const updatedBook: Book = {
      id: existingBook.id,
      title: data.title !== undefined ? data.title : existingBook.title,
      author: data.author !== undefined ? data.author : existingBook.author,
      genre: data.genre !== undefined ? data.genre : existingBook.genre,
      available:
        data.available !== undefined ? data.available : existingBook.available,
    };

    this.books[bookIndex] = updatedBook;
    return updatedBook;
  }

  public deleteBook(id: number): Book | undefined {
    const bookIndex = this.books.findIndex((book) => book.id === id);
    if (bookIndex === -1) {
      return undefined;
    }

    const [deletedBook] = this.books.splice(bookIndex, 1);
    return deletedBook;
  }
}

export const bookService = new BookService();
