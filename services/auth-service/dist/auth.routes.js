"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const auth_controller_1 = __importDefault(require("./auth.controller"));
const shared_1 = require("@freight-direct/shared");
const auth_validation_1 = require("./auth.validation");
const router = (0, express_1.Router)();
// Rate limiter for auth endpoints
const authLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 requests per window
    message: 'Too many authentication attempts, please try again later',
});
/**
 * @route   POST /auth/register
 * @desc    Register new user
 * @access  Public
 */
router.post('/register', authLimiter, (0, shared_1.validate)(auth_validation_1.registerSchema), auth_controller_1.default.register);
/**
 * @route   POST /auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login', authLimiter, (0, shared_1.validate)(auth_validation_1.loginSchema), auth_controller_1.default.login);
/**
 * @route   GET /auth/me
 * @desc    Get current user
 * @access  Private
 */
router.get('/me', shared_1.authenticate, auth_controller_1.default.getMe);
/**
 * @route   POST /auth/refresh
 * @desc    Refresh access token
 * @access  Public
 */
router.post('/refresh', (0, shared_1.validate)(auth_validation_1.refreshTokenSchema), auth_controller_1.default.refresh);
/**
 * @route   POST /auth/logout
 * @desc    Logout user
 * @access  Public
 */
router.post('/logout', (0, shared_1.validate)(auth_validation_1.refreshTokenSchema), auth_controller_1.default.logout);
exports.default = router;
//# sourceMappingURL=auth.routes.js.map