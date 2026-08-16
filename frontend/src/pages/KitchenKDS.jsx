import React, { useState, useEffect } from 'react';
import axiosClient from '../api/axiosClient';
import OrderTicket from '../components/OrderTicket';
import Navbar from '../components/Navbar';
import { ChefHat, Flame, BellRing, CheckCircle2, RefreshCw } from 'lucide-react';

export default function KitchenKDS() {
  const [orders, setOrders] = useState({ new: [], preparing: [], ready: [] });
  const [loading, setLoading] = useState(false);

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
      console.error("Error fetching orders for KDS", e);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 3000);
    return () => clearInterval(interval);
  }, []);

  const updateOrderStatus = async (orderId, status) => {
    try {
      await axiosClient.put(`/orders/${orderId}/status`, { status });
      fetchOrders();
    } catch (e) {
      console.error("Failed to update order status", e);
    }
  };

  const totalActive = orders.new.length + orders.preparing.length + orders.ready.length;

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col selection:bg-amber-500 selection:text-black">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex flex-col">
        {/* KDS Header & Stats */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
              <ChefHat size={26} />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
                Kitchen Display System
              </h1>
              <p className="text-xs font-semibold text-gray-400">Live order queue & prep station</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <div className="bg-gray-900 border border-gray-800 px-4 py-2 rounded-2xl text-xs font-bold flex items-center space-x-2">
              <span className="text-gray-400">Active Prep:</span>
              <span className="text-amber-400 font-black text-sm">{totalActive}</span>
            </div>
            <button 
              onClick={fetchOrders}
              className="w-9 h-9 rounded-2xl bg-gray-900 border border-gray-800 text-gray-400 hover:text-white flex items-center justify-center transition-colors"
            >
              <RefreshCw size={14} />
            </button>
          </div>
        </div>

        {/* 3-Column Display */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 flex-1 min-h-[600px]">
          {/* Column 1: New Incoming Orders */}
          <div className="bg-gray-900/90 rounded-3xl p-4 sm:p-5 border border-gray-800 flex flex-col">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-800">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
                <h2 className="text-base font-black text-white">1. New Orders</h2>
              </div>
              <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2.5 py-0.5 rounded-xl font-black text-xs">
                {orders.new.length}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {orders.new.map((order) => (
                <OrderTicket
                  key={order.id}
                  order={order}
                  onAction={(status) => updateOrderStatus(order.id, status)}
                />
              ))}
              {orders.new.length === 0 && (
                <div className="h-48 flex flex-col items-center justify-center text-center text-gray-600">
                  <p className="text-xs font-bold">No incoming orders</p>
                </div>
              )}
            </div>
          </div>

          {/* Column 2: Preparing / Cooking */}
          <div className="bg-gray-900/90 rounded-3xl p-4 sm:p-5 border border-orange-500/30 flex flex-col">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-800">
              <div className="flex items-center space-x-2">
                <Flame size={16} className="text-orange-500 animate-pulse" />
                <h2 className="text-base font-black text-orange-400">2. Preparing</h2>
              </div>
              <span className="bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2.5 py-0.5 rounded-xl font-black text-xs">
                {orders.preparing.length}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {orders.preparing.map((order) => (
                <OrderTicket
                  key={order.id}
                  order={order}
                  onAction={(status) => updateOrderStatus(order.id, status)}
                />
              ))}
              {orders.preparing.length === 0 && (
                <div className="h-48 flex flex-col items-center justify-center text-center text-gray-600">
                  <p className="text-xs font-bold">Kitchen is clear</p>
                </div>
              )}
            </div>
          </div>

          {/* Column 3: Ready for Pickup */}
          <div className="bg-gray-900/90 rounded-3xl p-4 sm:p-5 border border-emerald-500/30 flex flex-col">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-800">
              <div className="flex items-center space-x-2">
                <BellRing size={16} className="text-emerald-500" />
                <h2 className="text-base font-black text-emerald-400">3. Ready for Pickup</h2>
              </div>
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-xl font-black text-xs">
                {orders.ready.length}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {orders.ready.map((order) => (
                <OrderTicket
                  key={order.id}
                  order={order}
                  onAction={(status) => updateOrderStatus(order.id, status)}
                />
              ))}
              {orders.ready.length === 0 && (
                <div className="h-48 flex flex-col items-center justify-center text-center text-gray-600">
                  <p className="text-xs font-bold">No orders waiting for pickup</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
