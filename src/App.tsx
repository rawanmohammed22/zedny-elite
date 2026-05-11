import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ReportProvider } from './contexts/ReportContext';

// Auth Pages
import { Login } from './pages/auth/Login';
import { SignUp } from './pages/auth/SignUp';
import { Landing } from './pages/Landing';
import { AIAssistantEntry } from './pages/ai/AIAssistantEntry';
import { AIChat } from './pages/ai/AIChat';
import { DashboardChoice } from './pages/ai/DashboardChoice';

// Customer Pages
import { CustomerHome } from './pages/CustomerHome';
import { CustomerChat } from './pages/CustomerChat';

// Employee Pages
import { EmployeeDashboard } from './pages/EmployeeDashboard';

// Admin Pages
import { AdminDashboard } from './pages/AdminDashboard';
import { ReportDetails } from './pages/ReportDetails';

// Protected Route Component
interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: ('customer' | 'employee' | 'admin')[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

function AppRoutes() {
  const { isAuthenticated, user } = useAuth();

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Landing />} />
      <Route path="/ai-assistant" element={<AIAssistantEntry />} />
      <Route path="/ai-chat" element={<AIChat />} />
      <Route path="/dashboard-choice" element={<DashboardChoice />} />
      <Route path="/login" element={
        isAuthenticated ? (
          user?.role === 'customer' ? <Navigate to="/customer" replace /> :
            user?.role === 'employee' ? <Navigate to="/employee" replace /> :
              <Navigate to="/admin" replace />
        ) : (
          <Login />
        )
      } />
      <Route path="/signup" element={<SignUp />} />

      {/* Customer Routes */}
      <Route path="/customer" element={
        <ProtectedRoute allowedRoles={['customer']}>
          <CustomerHome />
        </ProtectedRoute>
      } />
      <Route path="/customer/chat" element={
        <ProtectedRoute allowedRoles={['customer']}>
          <CustomerChat />
        </ProtectedRoute>
      } />

      {/* Employee Routes */}
      <Route path="/employee" element={
        <ProtectedRoute allowedRoles={['employee']}>
          <EmployeeDashboard />
        </ProtectedRoute>
      } />

      {/* Admin Routes */}
      <Route path="/admin" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminDashboard />
        </ProtectedRoute>
      } />

      {/* Shared Report Details Route */}
      <Route path="/reports/:id" element={
        <ProtectedRoute allowedRoles={['employee', 'admin']}>
          <ReportDetails />
        </ProtectedRoute>
      } />

      {/* Fallback Route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <ReportProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </ReportProvider>
    </AuthProvider>
  );
}

export default App;
