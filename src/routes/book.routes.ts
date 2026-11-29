import { Router } from 'express';
import { Role } from '@prisma/client';
import { bookController } from '../controllers/book.controller.js';
import {
  authenticate,
  authorize,
} from '../middlewares/auth.middleware.js';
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

// 1. GET /api/books - Allowed for USER and ADMIN (401 for Guest)
router.get(
  '/',
  authenticate,
  authorize(Role.USER, Role.ADMIN),
  (req, res) => bookController.getAllBooks(req, res)
);

// 2. GET /api/books/:id - Allowed for USER and ADMIN (401 for Guest)
router.get(
  '/:id',
  authenticate,
  authorize(Role.USER, Role.ADMIN),
  validateParams(bookIdParamSchema),
  (req, res) => bookController.getBookById(req, res)
);

// 3. POST /api/books - Allowed ONLY for ADMIN (403 for USER, 401 for Guest)
router.post(
  '/',
  authenticate,
  authorize(Role.ADMIN),
  validateBody(createBookSchema),
  (req, res) => bookController.createBook(req, res)
);

// 4. PATCH /api/books/:id - Allowed ONLY for ADMIN (403 for USER, 401 for Guest)
router.patch(
  '/:id',
  authenticate,
  authorize(Role.ADMIN),
  validateParams(bookIdParamSchema),
  validateBody(updateBookSchema),
  (req, res) => bookController.updateBook(req, res)
);

// 5. DELETE /api/books/:id - Allowed ONLY for ADMIN (403 for USER, 401 for Guest)
router.delete(
  '/:id',
  authenticate,
  authorize(Role.ADMIN),
  validateParams(bookIdParamSchema),
  (req, res) => bookController.deleteBook(req, res)
);

export const bookRoutes = router;
