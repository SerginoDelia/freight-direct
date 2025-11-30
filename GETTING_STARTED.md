# 🚀 Getting Started with Freight Direct

Complete guide to run both backend and frontend.

---

## Prerequisites

- **Node.js** 18+ and npm
- **PostgreSQL** 14+
- **Git**

---

## 🎯 Quick Start (5 minutes)

### 1. Install Dependencies

**Backend:**
```bash
npm install
```

**Frontend:**
```bash
cd frontend
npm install
cd ..
```

### 2. Setup Database

```bash
# Create database
createdb freight_direct

# Or using psql
psql -U postgres
CREATE DATABASE freight_direct;
\q
```

### 3. Configure Environment

```bash
# Copy template
cp env.template .env

# Edit .env with your database URL
DATABASE_URL="postgresql://postgres:password@localhost:5432/freight_direct"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-change-this-too"
FRONTEND_URL="http://localhost:5173"
```

### 4. Initialize Database

```bash
# Push schema to database
npm run db:push

# Seed with demo data
npm run db:seed
```

### 5. Start Servers

**Terminal 1 - Backend:**
```bash
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### 6. Access Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health

---

## 🧪 Test Demo Accounts

**Shipper:**
- Email: `shipper@example.com`
- Password: `password123`

**Carrier:**
- Email: `carrier@example.com`
- Password: `password123`

---

## 📂 Project Structure

```
Freight-Direct/
├── prisma/              # Database schema & migrations
├── src/                 # Backend source code
│   ├── config/         # Configuration
│   ├── modules/        # Feature modules (auth, loads, offers)
│   ├── shared/         # Shared utilities, middleware
│   ├── app.ts          # Express app setup
│   └── server.ts       # Server entry point
├── frontend/            # Frontend React app
│   ├── src/
│   │   ├── components/ # Reusable UI components
│   │   ├── pages/      # Page components
│   │   ├── lib/        # Utilities & API client
│   │   ├── store/      # State management
│   │   └── types/      # TypeScript types
│   └── package.json
└── package.json         # Backend dependencies
```

---

## 🛠️ Development Workflow

### Backend Development

```bash
# Start with hot reload
npm run dev

# View database in browser
npm run db:studio

# Update database schema
npm run db:push

# Test API endpoints
# Use API_TESTS.http file with VS Code REST Client
```

### Frontend Development

```bash
cd frontend

# Start dev server with HMR
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## 🐳 Docker (Optional)

```bash
# Start all services
docker-compose up

# Backend: http://localhost:3000
# Frontend: Build separately or add to compose
# PostgreSQL: localhost:5432
# Redis: localhost:6379
```

---

## 📝 Common Scripts

### Backend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run db:push` - Push schema to database
- `npm run db:seed` - Seed database with demo data
- `npm run db:studio` - Open Prisma Studio

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

---

## 🔍 Troubleshooting

### Database Connection Issues

```bash
# Check if PostgreSQL is running
pg_isready

# Verify database exists
psql -l | grep freight_direct

# Test connection
psql -d freight_direct -U postgres
```

### Port Already in Use

```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>

# Or change port in .env
PORT=3001
```

### Module Not Found

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# For frontend
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### Prisma Issues

```bash
# Regenerate Prisma client
npx prisma generate

# Reset database (WARNING: Deletes all data!)
npx prisma db push --force-reset

# Seed again
npm run db:seed
```

---

## 🎓 Next Steps

1. **Explore the API** - Use `API_TESTS.http` to test endpoints
2. **Read the Code** - Start with `src/server.ts` and `src/app.ts` (fully annotated!)
3. **Learn Concepts** - Read `CODE_LEARNING_GUIDE.md`
4. **Build Features** - Check `PROJECT_SUMMARY.md` for roadmap

---

## 📚 Documentation

- `README.md` - API documentation
- `CODE_LEARNING_GUIDE.md` - Comprehensive tutorial
- `CODE_EXAMPLES_INDEX.md` - Quick reference
- `ARCHITECTURE_VISUAL.md` - System diagrams
- `DEPLOYMENT.md` - Production deployment
- `BUILD_SUMMARY.md` - What was built

---

## 🆘 Need Help?

1. Check `LEARNING_SUMMARY.md` for FAQ
2. Read error messages carefully
3. Check console/terminal for logs
4. Verify all environment variables are set
5. Ensure database is running and accessible

---

**Happy Coding! 🚀**

