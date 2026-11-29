import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validateBody } from '../middlewares/validate.middleware.js';
import {
  loginSchema,
  refreshTokenSchema,
  registerSchema,
} from '../validators/auth.validator.js';

const router = Router();

// POST /api/auth/register - Public registration (always assigns Role.USER)
router.post('/register', validateBody(registerSchema), (req, res) =>
  authController.register(req, res)
);

// POST /api/auth/login - Authenticate user and issue access & refresh tokens
router.post('/login', validateBody(loginSchema), (req, res) =>
  authController.login(req, res)
);

// POST /api/auth/refresh - Rotate refresh token and issue new access token
router.post('/refresh', validateBody(refreshTokenSchema), (req, res) =>
  authController.refresh(req, res)
);

// POST /api/auth/logout - Revoke refresh token
router.post('/logout', validateBody(refreshTokenSchema), (req, res) =>
  authController.logout(req, res)
);

// GET /api/auth/me - Get currently authenticated user profile
router.get('/me', authenticate, (req, res) => authController.getMe(req, res));

export const authRoutes = router;
