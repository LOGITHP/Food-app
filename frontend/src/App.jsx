import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Login from './pages/Login';
import Register from './pages/Register';
import CustomerMenu from './pages/CustomerMenu';
import WaiterDashboard from './pages/WaiterDashboard';
import KitchenKDS from './pages/KitchenKDS';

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
              
              {/* Customer Routes */}
              <Route path="/menu" element={<CustomerMenu />} />
              
              {/* Staff Routes */}
              <Route path="/waiter" element={<WaiterDashboard />} />
              <Route path="/kitchen" element={<KitchenKDS />} />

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
