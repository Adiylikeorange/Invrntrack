import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

import Landing from './pages/Landing/Landing';
import Login from './pages/Auth/Login';
import Signup from './pages/Auth/Signup';
import Dashboard from './pages/Dashboard/Dashboard';
import InventoryList from './pages/Inventory/InventoryList';
import ItemForm from './pages/Inventory/ItemForm';
import ItemDetail from './pages/Inventory/ItemDetail';
import ActivityLogs from './pages/ActivityLogs/ActivityLogs';
import Settings from './pages/Settings/Settings';
import StockAdvisor from './pages/StockAdvisor/StockAdvisor';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Protected Routes */}
          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/inventory" element={<InventoryList />} />
            <Route path="/inventory/add" element={<ItemForm />} />
            <Route path="/inventory/edit/:id" element={<ItemForm />} />
            <Route path="/inventory/:id" element={<ItemDetail />} />
            <Route path="/activity-logs" element={<ActivityLogs />} />
            <Route path="/stock-advisor" element={<StockAdvisor />} />
            <Route path="/settings" element={<Settings />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
