# 🚚 Freight Direct - Brokerless Freight Marketplace API

Complete backend API for direct shipper-carrier freight negotiation.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Setup environment
cp env.template .env
# Edit .env with your settings

# Setup database
npm run db:push

# Seed with demo data
npm run db:seed

# Start development server
npm run dev
```

## 📦 Tech Stack

- **Node.js** + **TypeScript**
- **Express.js** - Web framework
- **Prisma** - ORM
- **PostgreSQL** - Database
- **JWT** - Authentication
- **Zod** - Validation
- **Winston** - Logging

## 🗂️ Project Structure

```
src/
├── config/              # Configuration
├── modules/             # Feature modules
│   ├── auth/           # Authentication
│   ├── loads/          # Load management
│   └── offers/         # Offer/bidding system
├── shared/              # Shared utilities
│   ├── database/       # Prisma client
│   ├── errors/         # Custom errors
│   ├── middleware/     # Express middleware
│   └── utils/          # Helper functions
├── app.ts               # Express app setup
└── server.ts            # Server entry point
```

## 🔌 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register user
- `POST /api/v1/auth/login` - Login
- `GET /api/v1/auth/me` - Get current user
- `POST /api/v1/auth/refresh` - Refresh token
- `POST /api/v1/auth/logout` - Logout

### Loads (Shipper)
- `GET /api/v1/loads` - Get all loads
- `GET /api/v1/loads/my` - Get my loads
- `GET /api/v1/loads/:id` - Get load details
- `POST /api/v1/loads` - Create load
- `PATCH /api/v1/loads/:id` - Update load
- `DELETE /api/v1/loads/:id` - Delete load

### Offers (Carrier)
- `GET /api/v1/offers/my` - Get my offers
- `GET /api/v1/offers/load/:loadId` - Get offers for load
- `POST /api/v1/offers` - Submit offer
- `POST /api/v1/offers/:id/counter` - Counter offer
- `POST /api/v1/offers/:id/accept` - Accept offer
- `POST /api/v1/offers/:id/reject` - Reject offer
- `POST /api/v1/offers/:id/withdraw` - Withdraw offer

## 🧪 Demo Accounts

**Shipper:**
- Email: `shipper@example.com`
- Password: `password123`

**Carrier:**
- Email: `carrier@example.com`
- Password: `password123`

## 📝 Environment Variables

```env
NODE_ENV=development
PORT=3000
DATABASE_URL="postgresql://..."
JWT_SECRET="your-secret"
JWT_REFRESH_SECRET="your-refresh-secret"
FRONTEND_URL="http://localhost:5173"
```

## 🛠️ Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run db:push` - Push schema to database
- `npm run db:seed` - Seed database
- `npm run db:studio` - Open Prisma Studio

## 📚 Documentation

For detailed documentation and learning materials, see:
- `GETTING_STARTED.md` - Complete setup guide
- `CODE_LEARNING_GUIDE.md` - Educational code explanations
- `API_TESTS.http` - Test API endpoints

## ✅ Features

- ✅ JWT authentication
- ✅ Role-based access control (Shipper/Carrier)
- ✅ Load CRUD operations
- ✅ Offer submission & negotiation
- ✅ Input validation (Zod)
- ✅ Error handling
- ✅ Request logging
- ✅ Rate limiting
- ✅ CORS support
- ✅ Type safety (TypeScript)

## 🔒 Security

- Helmet.js for security headers
- CORS configured for frontend
- JWT token-based authentication
- Password hashing with bcrypt
- Input validation on all endpoints
- Rate limiting on API routes

## 📈 Next Steps

1. Configure your `.env` file
2. Run database migrations
3. Seed demo data
4. Test endpoints with `API_TESTS.http`
5. Connect frontend application

---

**Built with ❤️ and TypeScript**

