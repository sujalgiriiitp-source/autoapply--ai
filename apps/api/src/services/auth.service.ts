// =============================================
// AutoApply AI — Auth Service
// =============================================

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../server';
import { AppError } from '../middleware/error.middleware';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const REFRESH_SECRET = process.env.REFRESH_TOKEN_SECRET || 'dev-refresh-secret';
const JWT_EXPIRES = process.env.JWT_EXPIRES_IN || '15m';
const REFRESH_EXPIRES = process.env.REFRESH_TOKEN_EXPIRES_IN || '7d';
const OTP_MOCK_MODE = process.env.OTP_MOCK_MODE === 'true';

export class AuthService {
  /**
   * Register a new user with phone + email + password.
   * Creates user record and empty profile, generates OTP.
   */
  async register(phone: string, password: string, email?: string) {
    // Check if phone already registered
    const existing = await prisma.user.findUnique({ where: { phone } });
    if (existing) {
      throw new AppError(409, 'DUPLICATE_ENTRY', 'Phone number already registered');
    }
    
    if (email) {
      const existingEmail = await prisma.user.findUnique({ where: { email } });
      if (existingEmail) {
        throw new AppError(409, 'DUPLICATE_ENTRY', 'Email already registered');
      }
    }
    
    const passwordHash = await bcrypt.hash(password, 12);
    
    const user = await prisma.user.create({
      data: {
        phone,
        email: email || null,
        passwordHash,
        profile: {
          create: { phone, email: email || undefined },
        },
      },
      include: { profile: true },
    });
    
    // Generate and store OTP
    const otp = await this.generateOTP(user.id);
    
    return {
      userId: user.id,
      phone: user.phone,
      message: OTP_MOCK_MODE
        ? `Dev mode: Use OTP ${otp}`
        : 'OTP sent to your phone',
    };
  }
  
  /**
   * Login with phone/email + password.
   * Returns JWT access + refresh tokens.
   */
  async login(phoneOrEmail: string, password: string) {
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ phone: phoneOrEmail }, { email: phoneOrEmail }],
      },
    });
    
    if (!user) {
      throw new AppError(401, 'UNAUTHORIZED', 'Invalid credentials');
    }
    
    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      throw new AppError(401, 'UNAUTHORIZED', 'Invalid credentials');
    }
    
    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });
    
    const tokens = this.generateTokens(user.id);
    
    return {
      ...tokens,
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email,
        isVerified: user.isVerified,
        languagePreference: user.languagePreference,
      },
    };
  }
  
  /**
   * Verify OTP code for phone verification.
   */
  async verifyOTP(phone: string, code: string) {
    const user = await prisma.user.findUnique({ where: { phone } });
    if (!user) {
      throw new AppError(404, 'NOT_FOUND', 'User not found');
    }
    
    // In mock mode, accept "123456"
    if (OTP_MOCK_MODE && code === '123456') {
      await prisma.user.update({
        where: { id: user.id },
        data: { isVerified: true },
      });
      
      const tokens = this.generateTokens(user.id);
      return {
        ...tokens,
        user: {
          id: user.id,
          phone: user.phone,
          email: user.email,
          isVerified: true,
          languagePreference: user.languagePreference,
        },
      };
    }
    
    // Verify stored OTP
    const otpRecord = await prisma.oTPCode.findFirst({
      where: {
        userId: user.id,
        code,
        isUsed: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });
    
    if (!otpRecord) {
      throw new AppError(400, 'OTP_INVALID', 'Invalid or expired OTP');
    }
    
    // Mark OTP as used and verify user
    await prisma.$transaction([
      prisma.oTPCode.update({
        where: { id: otpRecord.id },
        data: { isUsed: true },
      }),
      prisma.user.update({
        where: { id: user.id },
        data: { isVerified: true },
      }),
    ]);
    
    const tokens = this.generateTokens(user.id);
    return {
      ...tokens,
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email,
        isVerified: true,
        languagePreference: user.languagePreference,
      },
    };
  }
  
  /**
   * Refresh access token using refresh token.
   */
  async refreshToken(refreshToken: string) {
    try {
      const decoded = jwt.verify(refreshToken, REFRESH_SECRET) as { userId: string };
      const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
      
      if (!user) {
        throw new AppError(401, 'UNAUTHORIZED', 'User not found');
      }
      
      return this.generateTokens(user.id);
    } catch {
      throw new AppError(401, 'UNAUTHORIZED', 'Invalid refresh token');
    }
  }
  
  // ---- Private Helpers ----
  
  private generateTokens(userId: string) {
    const accessToken = jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES as string });
    const refreshToken = jwt.sign({ userId }, REFRESH_SECRET, { expiresIn: REFRESH_EXPIRES as string });
    
    return {
      accessToken,
      refreshToken,
      expiresIn: 900, // 15 minutes in seconds
    };
  }
  
  private async generateOTP(userId: string): Promise<string> {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    
    await prisma.oTPCode.create({
      data: {
        userId,
        code,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      },
    });
    
    // TODO: Send via MSG91 when not in mock mode
    if (!OTP_MOCK_MODE) {
      console.log(`[OTP] Would send ${code} via MSG91 for user ${userId}`);
    }
    
    return code;
  }
}

export const authService = new AuthService();
