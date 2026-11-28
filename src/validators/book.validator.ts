import { z } from 'zod';

const nonEmptyTrimmedString = (fieldName: string) =>
  z
    .string({
      message: `${fieldName} is required and must be a string`,
    })
    .trim()
    .min(1, { message: `${fieldName} cannot be empty` });

export const createBookSchema = z.object({
  title: nonEmptyTrimmedString('title'),
  author: nonEmptyTrimmedString('author'),
  genre: nonEmptyTrimmedString('genre'),
  available: z
    .boolean({
      message: 'available must be a boolean',
    })
    .optional()
    .default(true),
});

export const updateBookSchema = z
  .object({
    title: nonEmptyTrimmedString('title').optional(),
    author: nonEmptyTrimmedString('author').optional(),
    genre: nonEmptyTrimmedString('genre').optional(),
    available: z
      .boolean({
        message: 'available must be a boolean',
      })
      .optional(),
  })
  .refine(
    (data) =>
      data.title !== undefined ||
      data.author !== undefined ||
      data.genre !== undefined ||
      data.available !== undefined,
    {
      message:
        'At least one field (title, author, genre, or available) must be provided for update',
    }
  );

export const bookIdParamSchema = z.object({
  id: z
    .string()
    .regex(/^[1-9]\d*$/, { message: 'Book ID must be a positive integer' })
    .transform((val) => Number(val)),
});

export type CreateBookSchemaType = z.infer<typeof createBookSchema>;
export type UpdateBookSchemaType = z.infer<typeof updateBookSchema>;
