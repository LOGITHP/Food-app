import React, { useState, useEffect } from 'react';
import axiosClient from '../api/axiosClient';
import OrderTicket from '../components/OrderTicket';
import { ChefHat } from 'lucide-react';

export default function KitchenKDS() {
  const [orders, setOrders] = useState({ new: [], preparing: [], ready: [] });

  const fetchOrders = async () => {
    try {
      const response = await axiosClient.get('/orders');
      const allOrders = response.data;
      
      setOrders({
        new: allOrders.filter(o => o.status === 'new'),
        preparing: allOrders.filter(o => o.status === 'preparing'),
        ready: allOrders.filter(o => o.status === 'ready'),
      });
    } catch (e) {
      console.error("Error fetching orders", e);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  const updateOrderStatus = async (orderId, status) => {
    try {
      await axiosClient.put(`/orders/${orderId}/status`, { status });
      fetchOrders();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-6">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center">
          <ChefHat size={32} className="text-status-preparing-text mr-3" />
          <h1 className="text-3xl font-bold">Kitchen Display System</h1>
        </div>
        <div className="flex items-center space-x-4">
          <div className="bg-gray-800 px-4 py-2 rounded-xl text-sm font-medium">
            <span className="text-gray-400">Total Active:</span> <span className="text-white ml-1">{orders.new.length + orders.preparing.length}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[calc(100vh-120px)]">
        {/* Column 1: New Orders */}
        <div className="bg-gray-800 rounded-3xl p-5 overflow-y-auto">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">New Orders</h2>
            <span className="bg-white text-gray-900 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">
              {orders.new.length}
            </span>
          </div>
          <div className="space-y-4">
            {orders.new.map(order => (
              <OrderTicket 
                key={order.id} 
                order={order} 
                onAction={(status) => updateOrderStatus(order.id, status)} 
              />
            ))}
          </div>
        </div>

        {/* Column 2: Preparing */}
        <div className="bg-gray-800 rounded-3xl p-5 overflow-y-auto border-t-4 border-status-preparing-text">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-status-preparing-text">Preparing</h2>
            <span className="bg-status-preparing-bg text-status-preparing-text border border-status-preparing-text/30 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">
              {orders.preparing.length}
            </span>
          </div>
          <div className="space-y-4">
            {orders.preparing.map(order => (
              <OrderTicket 
                key={order.id} 
                order={order} 
                onAction={(status) => updateOrderStatus(order.id, status)} 
              />
            ))}
          </div>
        </div>

        {/* Column 3: Ready */}
        <div className="bg-gray-800 rounded-3xl p-5 overflow-y-auto border-t-4 border-status-ready-text">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-status-ready-text">Ready for Pickup</h2>
            <span className="bg-status-ready-bg text-status-ready-text border border-status-ready-text/30 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">
              {orders.ready.length}
            </span>
          </div>
          <div className="space-y-4">
            {orders.ready.map(order => (
              <OrderTicket 
                key={order.id} 
                order={order} 
                onAction={(status) => updateOrderStatus(order.id, status)} 
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
