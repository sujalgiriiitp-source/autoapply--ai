// =============================================
// AutoApply AI — Auth Routes
// =============================================

import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validation.middleware';
import { authService } from '../services/auth.service';

export const authRouter = Router();

// ---- Validation Schemas ----

const registerSchema = z.object({
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Valid 10-digit Indian phone number required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  email: z.string().email('Valid email required').optional(),
});

const loginSchema = z.object({
  phoneOrEmail: z.string().min(1, 'Phone or email required'),
  password: z.string().min(1, 'Password required'),
});

const otpVerifySchema = z.object({
  phone: z.string().regex(/^[6-9]\d{9}$/),
  otp: z.string().length(6, 'OTP must be 6 digits'),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token required'),
});

// ---- Routes ----

/** POST /api/auth/register */
authRouter.post('/register', validate(registerSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { phone, password, email } = req.body;
    const result = await authService.register(phone, password, email);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

/** POST /api/auth/login */
authRouter.post('/login', validate(loginSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { phoneOrEmail, password } = req.body;
    const result = await authService.login(phoneOrEmail, password);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

/** POST /api/auth/verify-otp */
authRouter.post('/verify-otp', validate(otpVerifySchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { phone, otp } = req.body;
    const result = await authService.verifyOTP(phone, otp);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

/** POST /api/auth/refresh */
authRouter.post('/refresh', validate(refreshSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.body;
    const result = await authService.refreshToken(refreshToken);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});
