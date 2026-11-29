import type { Request, Response } from 'express';
import { authService } from '../services/auth.service.js';
import { AppError } from '../middlewares/error.middleware.js';
import type {
  LoginInput,
  RefreshTokenInput,
  RegisterInput,
} from '../validators/auth.validator.js';

export class AuthController {
  public async register(req: Request, res: Response): Promise<void> {
    const payload = req.body as RegisterInput;
    const result = await authService.register(payload);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: result,
    });
  }

  public async login(req: Request, res: Response): Promise<void> {
    const payload = req.body as LoginInput;
    const result = await authService.login(payload);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result,
    });
  }

  public async refresh(req: Request, res: Response): Promise<void> {
    const { refreshToken } = req.body as RefreshTokenInput;
    const tokens = await authService.refresh(refreshToken);

    res.status(200).json({
      success: true,
      message: 'Tokens refreshed successfully',
      data: tokens,
    });
  }

  public async logout(req: Request, res: Response): Promise<void> {
    const { refreshToken } = req.body as RefreshTokenInput;
    await authService.logout(refreshToken);

    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  }

  public async getMe(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const user = await authService.getMe(req.user.userId);

    res.status(200).json({
      success: true,
      data: user,
    });
  }
}

export const authController = new AuthController();
