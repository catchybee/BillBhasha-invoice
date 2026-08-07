import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useConvexAuth } from "@convex-dev/auth/react";
import AppLayout from './components/AppLayout';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import Invoices from './pages/Invoices';
import InvoiceNew from './pages/InvoiceNew';
import InvoiceDetail from './pages/InvoiceDetail';
import Scan from './pages/Scan';
import Settings from './pages/Settings';

export default function App() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  console.log("App state:", { isAuthenticated, isLoading });

  if (isLoading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  return (
    <BrowserRouter>
      {isAuthenticated ? (
        <AppLayout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/clients" element={<Clients />} />
            <Route path="/invoices" element={<Invoices />} />
            <Route path="/invoices/new" element={<InvoiceNew />} />
            <Route path="/invoices/:id" element={<InvoiceDetail />} />
            <Route path="/scan" element={<Scan />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
      ) : (
        <Routes>
          <Route path="*" element={<Auth />} />
        </Routes>
      )}
    </BrowserRouter>
  );
}
