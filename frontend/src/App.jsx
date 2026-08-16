import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Login from './pages/Login';
import Register from './pages/Register';
import AccessDenied from './pages/AccessDenied';
import CustomerMenu from './pages/CustomerMenu';
import WaiterDashboard from './pages/WaiterDashboard';
import KitchenKDS from './pages/KitchenKDS';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="font-sans text-gray-900 bg-gray-50 min-h-screen">
            <Routes>
              <Route path="/" element={<Navigate to="/menu" replace />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/denied" element={<AccessDenied />} />

              {/* Customer-only route */}
              <Route
                path="/menu"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <CustomerMenu />
                  </ProtectedRoute>
                }
              />

              {/* Staff-only route */}
              <Route
                path="/waiter"
                element={
                  <ProtectedRoute allowedRoles={['staff']}>
                    <WaiterDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Admin/Kitchen-only route */}
              <Route
                path="/kitchen"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <KitchenKDS />
                  </ProtectedRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/menu" replace />} />
            </Routes>
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
