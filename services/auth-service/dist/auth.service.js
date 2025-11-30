"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const client_1 = require("@prisma/client");
const shared_1 = require("@freight-direct/shared");
class AuthService {
    constructor() {
        this.jwtSecret = process.env.JWT_SECRET || 'change-this-secret-key';
        this.jwtRefreshSecret = process.env.JWT_REFRESH_SECRET || 'change-this-refresh-secret';
        this.jwtExpiresIn = process.env.JWT_EXPIRES_IN || '7d';
        this.jwtRefreshExpiresIn = process.env.JWT_REFRESH_EXPIRES_IN || '30d';
    }
    /**
     * Register new user
     */
    async register(data) {
        // Check if user already exists
        const existingUser = await shared_1.prisma.user.findUnique({
            where: { email: data.email.toLowerCase() },
        });
        if (existingUser) {
            throw new shared_1.ConflictError('User with this email already exists');
        }
        // Hash password
        const passwordHash = await bcryptjs_1.default.hash(data.password, 12);
        // Create user
        const user = await shared_1.prisma.user.create({
            data: {
                email: data.email.toLowerCase(),
                passwordHash,
                firstName: data.firstName,
                lastName: data.lastName,
                phone: data.phone,
                role: data.role,
                status: client_1.UserStatus.PENDING_VERIFICATION,
            },
        });
        // Create profile based on role
        if (data.role === 'SHIPPER') {
            await shared_1.prisma.shipperProfile.create({
                data: { userId: user.id },
            });
        }
        else if (data.role === 'CARRIER') {
            await shared_1.prisma.carrierProfile.create({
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
    async login(data) {
        // Find user
        const user = await shared_1.prisma.user.findUnique({
            where: { email: data.email.toLowerCase() },
        });
        if (!user) {
            throw new shared_1.UnauthorizedError('Invalid credentials');
        }
        // Check if user is active
        if (user.status === 'BANNED' || user.status === 'SUSPENDED') {
            throw new shared_1.UnauthorizedError('Account is not active');
        }
        // Verify password
        const isPasswordValid = await bcryptjs_1.default.compare(data.password, user.passwordHash);
        if (!isPasswordValid) {
            throw new shared_1.UnauthorizedError('Invalid credentials');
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
    async getMe(userId) {
        const user = await shared_1.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new shared_1.NotFoundError('User');
        }
        return this.sanitizeUser(user);
    }
    /**
     * Refresh access token
     */
    async refreshToken(refreshToken) {
        try {
            // Verify refresh token
            const decoded = jsonwebtoken_1.default.verify(refreshToken, this.jwtRefreshSecret);
            // Check if token exists in database
            const tokenRecord = await shared_1.prisma.token.findUnique({
                where: { refreshToken },
                include: { user: true },
            });
            if (!tokenRecord || tokenRecord.expiresAt < new Date()) {
                throw new shared_1.UnauthorizedError('Invalid or expired refresh token');
            }
            // Generate new access token
            const accessToken = this.generateAccessToken(tokenRecord.user);
            return { accessToken };
        }
        catch (error) {
            throw new shared_1.UnauthorizedError('Invalid refresh token');
        }
    }
    /**
     * Logout user
     */
    async logout(refreshToken) {
        await shared_1.prisma.token.deleteMany({
            where: { refreshToken },
        });
    }
    /**
     * Generate access and refresh tokens
     */
    generateTokens(user) {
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
    generateAccessToken(user) {
        return jsonwebtoken_1.default.sign({
            id: user.id,
            email: user.email,
            role: user.role,
        }, this.jwtSecret, { expiresIn: this.jwtExpiresIn });
    }
    /**
     * Generate refresh token
     */
    generateRefreshToken(user) {
        const refreshToken = jsonwebtoken_1.default.sign({ id: user.id }, this.jwtRefreshSecret, { expiresIn: this.jwtRefreshExpiresIn });
        // Store refresh token in database
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 30);
        shared_1.prisma.token.create({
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
    sanitizeUser(user) {
        const { passwordHash, ...sanitized } = user;
        return sanitized;
    }
}
exports.default = new AuthService();
//# sourceMappingURL=auth.service.js.map