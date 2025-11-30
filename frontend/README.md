# Freight Direct Frontend

React + TypeScript + Vite frontend for the brokerless freight marketplace.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open http://localhost:5173
```

## 📦 Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **React Router** - Routing
- **React Query** - Server state management
- **Zustand** - Global state management
- **React Hook Form** - Form handling
- **Zod** - Schema validation
- **Axios** - HTTP client

## 🏗️ Project Structure

```
src/
├── components/       # Reusable UI components
│   ├── Navbar.tsx
│   ├── ProtectedRoute.tsx
│   └── LoadingSpinner.tsx
├── pages/           # Page components
│   ├── LandingPage.tsx
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── shipper/     # Shipper-specific pages
│   │   ├── Dashboard.tsx
│   │   ├── CreateLoad.tsx
│   │   └── LoadDetails.tsx
│   └── carrier/     # Carrier-specific pages
│       ├── Dashboard.tsx
│       ├── LoadBrowse.tsx
│       └── LoadDetails.tsx
├── lib/             # Utilities and API client
│   ├── api.ts       # Axios instance + API methods
│   └── utils.ts     # Helper functions
├── store/           # Zustand stores
│   └── authStore.ts # Authentication state
├── types/           # TypeScript type definitions
│   └── index.ts
├── App.tsx          # Main app component
├── main.tsx         # Entry point
└── index.css        # Global styles
```

## 🎨 Features

### For Shippers
- ✅ Post freight loads
- ✅ View and manage loads
- ✅ Receive offers from carriers
- ✅ Negotiate rates directly
- ✅ Accept best offer

### For Carriers
- ✅ Browse available loads
- ✅ Filter by equipment type, location
- ✅ Submit competitive offers
- ✅ Negotiate with shippers
- ✅ Track offer status

### General
- ✅ JWT authentication
- ✅ Role-based access control (Shipper/Carrier)
- ✅ Responsive design
- ✅ Form validation
- ✅ Error handling
- ✅ Loading states

## 🔧 Development

```bash
# Install dependencies
npm install

# Start dev server with HMR
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## 🌐 Environment Variables

Create a `.env.local` file (optional - proxies to http://localhost:3000 by default):

```env
VITE_API_URL=http://localhost:3000/api/v1
```

## 📝 Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Lint code

## 🎯 Demo Accounts

Use these credentials to test:

**Shipper:**
- Email: `shipper@example.com`
- Password: `password123`

**Carrier:**
- Email: `carrier@example.com`
- Password: `password123`

## 📚 Learn More

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [TailwindCSS Documentation](https://tailwindcss.com)
- [React Query Documentation](https://tanstack.com/query)

## 🤝 Contributing

This is an MVP project. Contributions welcome!

