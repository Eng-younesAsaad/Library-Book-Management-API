import type { Request, Response } from 'express';
import { bookService } from '../services/book.service.js';
import { AppError } from '../middlewares/error.middleware.js';
import type {
  CreateBookInput,
  UpdateBookInput,
} from '../models/book.model.js';

export class BookController {
  public async getAllBooks(_req: Request, res: Response): Promise<void> {
    const books = await bookService.getAllBooks();
    res.status(200).json({
      success: true,
      count: books.length,
      data: books,
    });
  }

  public async getBookById(req: Request, res: Response): Promise<void> {
    const id = Number(req.params.id);
    const book = await bookService.getBookById(id);

    if (!book) {
      throw new AppError(`Book with ID ${id} not found`, 404);
    }

    res.status(200).json({
      success: true,
      data: book,
    });
  }

  public async createBook(req: Request, res: Response): Promise<void> {
    const payload = req.body as CreateBookInput;
    const createdBook = await bookService.createBook(payload);

    res.status(201).json({
      success: true,
      message: 'Book created successfully',
      data: createdBook,
    });
  }

  public async updateBook(req: Request, res: Response): Promise<void> {
    const id = Number(req.params.id);
    const payload = req.body as UpdateBookInput;
    const updatedBook = await bookService.updateBook(id, payload);

    if (!updatedBook) {
      throw new AppError(`Book with ID ${id} not found`, 404);
    }

    res.status(200).json({
      success: true,
      message: 'Book updated successfully',
      data: updatedBook,
    });
  }

  public async deleteBook(req: Request, res: Response): Promise<void> {
    const id = Number(req.params.id);
    const deletedBook = await bookService.deleteBook(id);

    if (!deletedBook) {
      throw new AppError(`Book with ID ${id} not found`, 404);
    }

    res.status(200).json({
      success: true,
      message: `Book with ID ${id} deleted successfully`,
      data: deletedBook,
    });
  }
}

export const bookController = new BookController();
