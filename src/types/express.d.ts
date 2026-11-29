import type { Role } from '@prisma/client';

export interface AuthenticatedUser {
  userId: number;
  email: string;
  role: Role;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}
