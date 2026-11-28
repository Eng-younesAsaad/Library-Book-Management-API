import { Router } from 'express';
import { bookController } from '../controllers/book.controller.js';
import {
  validateBody,
  validateParams,
} from '../middlewares/validate.middleware.js';
import {
  bookIdParamSchema,
  createBookSchema,
  updateBookSchema,
} from '../validators/book.validator.js';

const router = Router();

// 1. GET /api/books - List all books
router.get('/', (req, res) => bookController.getAllBooks(req, res));

// 2. GET /api/books/:id - Get a single book by ID
router.get('/:id', validateParams(bookIdParamSchema), (req, res) =>
  bookController.getBookById(req, res)
);

// 3. POST /api/books - Create a new book
router.post('/', validateBody(createBookSchema), (req, res) =>
  bookController.createBook(req, res)
);

// 4. PATCH /api/books/:id - Partially update a book
router.patch(
  '/:id',
  validateParams(bookIdParamSchema),
  validateBody(updateBookSchema),
  (req, res) => bookController.updateBook(req, res)
);

// 5. DELETE /api/books/:id - Delete a book
router.delete('/:id', validateParams(bookIdParamSchema), (req, res) =>
  bookController.deleteBook(req, res)
);

export const bookRoutes = router;
