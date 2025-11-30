"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const app_1 = __importDefault(require("./app"));
const shared_1 = require("@freight-direct/shared");
// Load environment variables
dotenv_1.default.config();
const PORT = process.env.AUTH_SERVICE_PORT || 3001;
const startServer = async () => {
    try {
        // Test database connection
        await shared_1.prisma.$connect();
        shared_1.logger.info('Database connected successfully');
        // Create Express app
        const app = (0, app_1.default)();
        // Start server
        const server = app.listen(PORT, () => {
            shared_1.logger.info(`
        ╔═══════════════════════════════════════════════════════════╗
        ║                                                           ║
        ║              🔐  Auth Service - Running  🔐              ║
        ║                                                           ║
        ║   Port:        ${PORT.toString().padEnd(44)}║
        ║   Environment: ${(process.env.NODE_ENV || 'development').padEnd(44)}║
        ║                                                           ║
        ║   Health:      http://localhost:${PORT}/health${' '.repeat(20)}║
        ║                                                           ║
        ╚═══════════════════════════════════════════════════════════╝
      `);
        });
        // Graceful shutdown
        const gracefulShutdown = async (signal) => {
            shared_1.logger.info(`${signal} received, shutting down gracefully...`);
            server.close(async () => {
                shared_1.logger.info('HTTP server closed');
                await shared_1.prisma.$disconnect();
                shared_1.logger.info('Database disconnected');
                process.exit(0);
            });
            setTimeout(() => {
                shared_1.logger.error('Forcing shutdown after timeout');
                process.exit(1);
            }, 10000);
        };
        process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
        process.on('SIGINT', () => gracefulShutdown('SIGINT'));
        process.on('uncaughtException', (error) => {
            shared_1.logger.error('Uncaught Exception:', error);
            gracefulShutdown('uncaughtException');
        });
        process.on('unhandledRejection', (reason, promise) => {
            shared_1.logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
            gracefulShutdown('unhandledRejection');
        });
    }
    catch (error) {
        shared_1.logger.error('Failed to start server:', error);
        process.exit(1);
    }
};
startServer();
//# sourceMappingURL=server.js.map