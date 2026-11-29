import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { Role } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { env } from '../config/env.js';
import { AppError } from '../middlewares/error.middleware.js';
import type {
  LoginInput,
  RegisterInput,
} from '../validators/auth.validator.js';

export interface SafeUser {
  id: number;
  name: string;
  email: string;
  role: Role;
  createdAt: Date;
}

export interface AuthResponse {
  user: SafeUser;
  accessToken: string;
  refreshToken: string;
}

interface RefreshTokenJwtPayload {
  sub: number;
  jti: string;
  exp?: number;
}

const SALT_ROUNDS = 10;

export class AuthService {
  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  private signAccessToken(user: {
    id: number;
    email: string;
    role: Role;
  }): string {
    const options: SignOptions = {
      expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions['expiresIn'],
    };

    return jwt.sign(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
      },
      env.JWT_ACCESS_SECRET,
      options
    );
  }

  private async issueAndStoreRefreshToken(userId: number): Promise<string> {
    const jti = crypto.randomUUID();
    const options: SignOptions = {
      expiresIn: env.JWT_REFRESH_EXPIRES_IN as SignOptions['expiresIn'],
    };

    const refreshToken = jwt.sign(
      {
        sub: userId,
        jti,
      },
      env.JWT_REFRESH_SECRET,
      options
    );

    const decoded = jwt.decode(refreshToken) as RefreshTokenJwtPayload | null;
    const expiresAt =
      decoded?.exp !== undefined
        ? new Date(decoded.exp * 1000)
        : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const tokenHash = this.hashToken(refreshToken);

    await prisma.refreshToken.create({
      data: {
        tokenHash,
        userId,
        expiresAt,
        revoked: false,
      },
    });

    return refreshToken;
  }

  public async register(data: RegisterInput): Promise<AuthResponse> {
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new AppError('User with this email already exists', 409);
    }

    const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);

    const createdUser = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
        role: Role.USER,
      },
    });

    const safeUser: SafeUser = {
      id: createdUser.id,
      name: createdUser.name,
      email: createdUser.email,
      role: createdUser.role,
      createdAt: createdUser.createdAt,
    };

    const accessToken = this.signAccessToken(safeUser);
    const refreshToken = await this.issueAndStoreRefreshToken(safeUser.id);

    return {
      user: safeUser,
      accessToken,
      refreshToken,
    };
  }

  public async login(data: LoginInput): Promise<AuthResponse> {
    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    const isPasswordValid = await bcrypt.compare(
      data.password,
      user.passwordHash
    );

    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    const safeUser: SafeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    };

    const accessToken = this.signAccessToken(safeUser);
    const refreshToken = await this.issueAndStoreRefreshToken(safeUser.id);

    return {
      user: safeUser,
      accessToken,
      refreshToken,
    };
  }

  public async refresh(
    rawRefreshToken: string
  ): Promise<{ accessToken: string; refreshToken: string }> {
    let payload: RefreshTokenJwtPayload;
    try {
      payload = jwt.verify(
        rawRefreshToken,
        env.JWT_REFRESH_SECRET
      ) as unknown as RefreshTokenJwtPayload;
    } catch {
      throw new AppError('Invalid or expired refresh token', 401);
    }

    if (typeof payload?.sub !== 'number') {
      throw new AppError('Invalid refresh token payload', 401);
    }

    const tokenHash = this.hashToken(rawRefreshToken);
    const storedToken = await prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (
      !storedToken ||
      storedToken.revoked ||
      storedToken.expiresAt.getTime() <= Date.now()
    ) {
      throw new AppError('Refresh token is invalid, expired, or revoked', 401);
    }

    await prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { revoked: true },
    });

    const accessToken = this.signAccessToken({
      id: storedToken.user.id,
      email: storedToken.user.email,
      role: storedToken.user.role,
    });

    const newRefreshToken = await this.issueAndStoreRefreshToken(
      storedToken.user.id
    );

    return {
      accessToken,
      refreshToken: newRefreshToken,
    };
  }

  public async logout(rawRefreshToken: string): Promise<void> {
    const tokenHash = this.hashToken(rawRefreshToken);

    const storedToken = await prisma.refreshToken.findUnique({
      where: { tokenHash },
    });

    if (!storedToken || storedToken.revoked) {
      throw new AppError('Refresh token is invalid or already revoked', 401);
    }

    await prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { revoked: true },
    });
  }

  public async getMe(userId: number): Promise<SafeUser> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError('Authenticated user no longer exists', 404);
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    };
  }
}

export const authService = new AuthService();
