import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ParallaxProvider } from 'react-scroll-parallax';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './hooks/useCart';
import { ToastProvider } from './components/ui/Toast';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Buy from './pages/Buy';
import Inventory from './pages/Inventory';

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <ParallaxProvider>
            <ToastProvider>
              <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute allowedRole="ADMIN">
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/buy"
                  element={
                    <ProtectedRoute allowedRole="CUSTOMER">
                      <Buy />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/inventory"
                  element={
                    <ProtectedRoute allowedRole="ADMIN">
                      <Inventory />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<Navigate to="/login" replace />} />
              </Routes>
            </ToastProvider>
          </ParallaxProvider>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
