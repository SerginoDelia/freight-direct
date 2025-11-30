"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const compression_1 = __importDefault(require("compression"));
const morgan_1 = __importDefault(require("morgan"));
const shared_1 = require("@freight-direct/shared");
const auth_routes_1 = __importDefault(require("./auth.routes"));
const createApp = () => {
    const app = (0, express_1.default)();
    // Security middleware
    app.use((0, helmet_1.default)());
    // CORS
    app.use((0, cors_1.default)({
        origin: process.env.FRONTEND_URL || 'http://localhost:5173',
        credentials: true,
    }));
    // Body parsing middleware
    app.use(express_1.default.json({ limit: '10mb' }));
    app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
    // Compression
    app.use((0, compression_1.default)());
    // HTTP request logging
    if (process.env.NODE_ENV === 'development') {
        app.use((0, morgan_1.default)('dev', { stream: shared_1.morganStream }));
    }
    else {
        app.use((0, morgan_1.default)('combined', { stream: shared_1.morganStream }));
    }
    // Health check
    app.get('/health', (req, res) => {
        res.status(200).json({
            success: true,
            service: 'auth-service',
            message: 'Auth service is healthy',
            timestamp: new Date().toISOString(),
        });
    });
    // Routes
    app.use('/auth', auth_routes_1.default);
    // 404 handler
    app.use(shared_1.notFoundHandler);
    // Global error handler
    app.use(shared_1.errorHandler);
    shared_1.logger.info('Auth Service configured');
    return app;
};
exports.default = createApp;
//# sourceMappingURL=app.js.map