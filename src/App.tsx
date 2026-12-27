import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import { queryClient } from './config/queryClient';
import AppRoutes from './routes/AppRoutes';
import api from './services/api';
import { useAuthStore } from './store/authStore';

export default function App() {
  // ── Startup Security Check ──
  React.useEffect(() => {
    const checkConnection = async () => {
      const { user } = useAuthStore.getState();
      if (!user || window.location.pathname === '/admin/login') {
        return;
      }

      try {
        await api.get('/auth/validate');
      } catch {
        // Handled automatically by api.ts interceptor (silent refresh, or logout on 401)
      }
    };
    checkConnection();
  }, []);

  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Toaster position="top-right" />
          <AppRoutes />
        </BrowserRouter>
      </QueryClientProvider>
    </HelmetProvider>
  );
}
