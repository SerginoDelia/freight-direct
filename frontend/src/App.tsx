import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/authStore';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ShipperDashboard from './pages/shipper/Dashboard';
import CreateLoad from './pages/shipper/CreateLoad';
import ShipperLoadDetails from './pages/shipper/LoadDetails';
import CarrierDashboard from './pages/carrier/Dashboard';
import LoadBrowse from './pages/carrier/LoadBrowse';
import CarrierLoadDetails from './pages/carrier/LoadDetails';

// Components
import ProtectedRoute from './components/ProtectedRoute';
import LoadingSpinner from './components/LoadingSpinner';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  const { fetchUser, isLoading } = useAuthStore();

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Shipper routes */}
          <Route
            path="/shipper"
            element={
              <ProtectedRoute allowedRoles={['SHIPPER']}>
                <ShipperDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/shipper/loads/new"
            element={
              <ProtectedRoute allowedRoles={['SHIPPER']}>
                <CreateLoad />
              </ProtectedRoute>
            }
          />
          <Route
            path="/shipper/loads/:id"
            element={
              <ProtectedRoute allowedRoles={['SHIPPER']}>
                <ShipperLoadDetails />
              </ProtectedRoute>
            }
          />

          {/* Carrier routes */}
          <Route
            path="/carrier"
            element={
              <ProtectedRoute allowedRoles={['CARRIER']}>
                <CarrierDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/carrier/browse"
            element={
              <ProtectedRoute allowedRoles={['CARRIER']}>
                <LoadBrowse />
              </ProtectedRoute>
            }
          />
          <Route
            path="/carrier/loads/:id"
            element={
              <ProtectedRoute allowedRoles={['CARRIER']}>
                <CarrierLoadDetails />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />
    </QueryClientProvider>
  );
}

export default App;

