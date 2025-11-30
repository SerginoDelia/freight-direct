import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { PrismaClient, User, UserRole, UserStatus } from '@prisma/client';
import {
  UnauthorizedError,
  ConflictError,
  NotFoundError,
} from '@freight-direct/shared';

const prisma = new PrismaClient();

export interface RegisterUserDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface UserResponse {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  status: UserStatus;
  createdAt: Date;
}

class AuthService {
  private jwtSecret = process.env.JWT_SECRET || 'change-this-secret-key';
  private jwtRefreshSecret = process.env.JWT_REFRESH_SECRET || 'change-this-refresh-secret';
  private jwtExpiresIn = process.env.JWT_EXPIRES_IN || '7d';
  private jwtRefreshExpiresIn = process.env.JWT_REFRESH_EXPIRES_IN || '30d';

  /**
   * Register new user
   */
  async register(data: RegisterUserDto): Promise<{ user: UserResponse; tokens: AuthTokens }> {
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email.toLowerCase() },
    });

    if (existingUser) {
      throw new ConflictError('User with this email already exists');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(data.password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: data.email.toLowerCase(),
        passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        role: data.role,
        status: UserStatus.PENDING_VERIFICATION,
      },
    });

    // Create profile based on role
    if (data.role === 'SHIPPER') {
      await prisma.shipperProfile.create({
        data: { userId: user.id },
      });
    } else if (data.role === 'CARRIER') {
      await prisma.carrierProfile.create({
        data: {
          userId: user.id,
          mcNumber: 'PENDING',
        },
      });
    }

    // Generate tokens
    const tokens = this.generateTokens(user);

    return {
      user: this.sanitizeUser(user),
      tokens,
    };
  }

  /**
   * Login user
   */
  async login(data: LoginDto): Promise<{ user: UserResponse; tokens: AuthTokens }> {
    // Find user
    const user = await prisma.user.findUnique({
      where: { email: data.email.toLowerCase() },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid credentials');
    }

    // Check if user is active
    if (user.status === 'BANNED' || user.status === 'SUSPENDED') {
      throw new UnauthorizedError('Account is not active');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(data.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid credentials');
    }

    // Generate tokens
    const tokens = this.generateTokens(user);

    return {
      user: this.sanitizeUser(user),
      tokens,
    };
  }

  /**
   * Get current user
   */
  async getMe(userId: string): Promise<UserResponse> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundError('User');
    }

    return this.sanitizeUser(user);
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string): Promise<{ accessToken: string }> {
    try {
      // Verify refresh token
      const decoded = jwt.verify(refreshToken, this.jwtRefreshSecret) as any;

      // Check if token exists in database
      const tokenRecord = await prisma.token.findUnique({
        where: { refreshToken },
        include: { user: true },
      });

      if (!tokenRecord || tokenRecord.expiresAt < new Date()) {
        throw new UnauthorizedError('Invalid or expired refresh token');
      }

      // Generate new access token
      const accessToken = this.generateAccessToken(tokenRecord.user);

      return { accessToken };
    } catch (error) {
      throw new UnauthorizedError('Invalid refresh token');
    }
  }

  /**
   * Logout user
   */
  async logout(refreshToken: string): Promise<void> {
    await prisma.token.deleteMany({
      where: { refreshToken },
    });
  }

  /**
   * Generate access and refresh tokens
   */
  private generateTokens(user: User): AuthTokens {
    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    return {
      accessToken,
      refreshToken,
    };
  }

  /**
   * Generate access token
   */
  private generateAccessToken(user: User): string {
    // @ts-ignore - Type issue with jsonwebtoken expiresIn
    return jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      this.jwtSecret,
      { expiresIn: this.jwtExpiresIn }
    );
  }

  /**
   * Generate refresh token
   */
  private generateRefreshToken(user: User): string {
    // @ts-ignore - Type issue with jsonwebtoken expiresIn
    const refreshToken = jwt.sign(
      { id: user.id },
      this.jwtRefreshSecret,
      { expiresIn: this.jwtRefreshExpiresIn }
    );

    // Store refresh token in database
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    prisma.token.create({
      data: {
        userId: user.id,
        refreshToken,
        expiresAt,
      },
    });

    return refreshToken;
  }

  /**
   * Remove sensitive data from user object
   */
  private sanitizeUser(user: User): UserResponse {
    const { passwordHash, ...sanitized } = user;
    return sanitized as UserResponse;
  }
}

export default new AuthService();

