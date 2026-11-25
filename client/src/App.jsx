import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { FloatingChatWidget } from './components/FloatingChatWidget';
import { ProtectedRoute } from './components/ProtectedRoute';

// Pages
import LandingPage from './pages/LandingPage';
import ProductsPage from './pages/ProductsPage';
import OrdersPage from './pages/OrdersPage';
import SupportChatPage from './pages/SupportChatPage';
import TicketsPage from './pages/TicketsPage';
import FAQPage from './pages/FAQPage';
import AgentDashboard from './pages/AgentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100">
          <Navbar />
          <main className="flex-1">
            <Routes>
              {/* Public & Customer Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/chat" element={<SupportChatPage />} />
              <Route path="/tickets" element={<TicketsPage />} />
              <Route path="/faqs" element={<FAQPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Legacy Login Route Fallbacks */}
              <Route path="/login/citizen" element={<Navigate to="/login" replace />} />
              <Route path="/login/officer" element={<Navigate to="/login" replace />} />
              <Route path="/login/admin" element={<Navigate to="/login" replace />} />

              {/* Protected Customer Routes */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute allowedRoles={['customer', 'agent', 'admin']}>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* Support Agent Protected Routes */}
              <Route
                path="/agent/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['agent', 'admin']}>
                    <AgentDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Administrator Protected Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Wildcard Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          
          {/* Floating AI Support Widget across all pages */}
          <FloatingChatWidget />
          
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
