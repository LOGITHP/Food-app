import React, { useState, useEffect, useContext } from 'react';
import axiosClient from '../api/axiosClient';
import FoodCard from '../components/FoodCard';
import Navbar from '../components/Navbar';
import { CartContext } from '../context/CartContext';
import { 
  Search, 
  ShoppingCart, 
  Bell, 
  ClipboardList, 
  X, 
  CheckCircle2, 
  Flame, 
  Sparkles, 
  Utensils, 
  GlassWater, 
  ReceiptText, 
  Plus, 
  Minus, 
  Trash2,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CustomerMenu() {
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [currentTable, setCurrentTable] = useState('T1');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [myOrders, setMyOrders] = useState([]);
  const [orderPlacing, setOrderPlacing] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [serviceMessage, setServiceMessage] = useState(null);

  const { cartItems, addToCart, removeFromCart, clearCart, getSubtotal } = useContext(CartContext);

  // Fetch menu
  const fetchMenu = async () => {
    try {
      const response = await axiosClient.get('/menu');
      setMenuItems(response.data);
      const uniqueCats = ['All', ...new Set(response.data.map(item => item.category))];
      setCategories(uniqueCats);
    } catch (error) {
      console.error("Failed to fetch menu", error);
    }
  };

  // Fetch table orders for tracking
  const fetchMyOrders = async () => {
    try {
      const response = await axiosClient.get(`/orders?table_id=${currentTable}`);
      setMyOrders(response.data);
    } catch (e) {
      console.error("Failed to fetch table orders", e);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, []);

  useEffect(() => {
    fetchMyOrders();
    const interval = setInterval(fetchMyOrders, 5000);
    return () => clearInterval(interval);
  }, [currentTable]);

  // Filter items
  const filteredMenu = menuItems.filter(item => {
    const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesVeg = vegOnly ? item.is_veg : true;
    return matchesCategory && matchesSearch && matchesVeg;
  });

  const subtotal = getSubtotal();
  const tax = Math.round(subtotal * 0.05); // 5% GST
  const grandTotal = subtotal + tax;

  // Place Order
  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) return;
    setOrderPlacing(true);
    try {
      const orderPayload = {
        table_id: currentTable,
        items: cartItems.map(item => ({
          item_id: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price
        })),
        subtotal: subtotal,
        tax: tax,
        total: grandTotal
      };

      const res = await axiosClient.post('/orders', orderPayload);
      clearCart();
      setIsCartOpen(false);
      setOrderSuccess(res.data);
      fetchMyOrders();
    } catch (e) {
      console.error("Error placing order", e);
      alert("Failed to place order. Please try again.");
    } finally {
      setOrderPlacing(false);
    }
  };

  // Request Service
  const handleRequestService = async (type) => {
    try {
      await axiosClient.post('/services', { table_number: currentTable, type });
      setServiceMessage(`Waiter has been notified for: ${type.toUpperCase()}`);
      setIsServiceModalOpen(false);
      setTimeout(() => setServiceMessage(null), 4000);
    } catch (e) {
      console.error(e);
      alert("Could not notify staff. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col selection:bg-red-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar currentTable={currentTable} onTableChange={setCurrentTable} />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 pb-32">
        {/* Service Success Notification */}
        {serviceMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mb-6 p-4 bg-emerald-600 text-white font-bold rounded-2xl shadow-lg flex items-center justify-between"
          >
            <div className="flex items-center space-x-2">
              <CheckCircle2 size={20} />
              <span>{serviceMessage}</span>
            </div>
            <button onClick={() => setServiceMessage(null)} className="text-white/80 hover:text-white">
              <X size={18} />
            </button>
          </motion.div>
        )}

        {/* Hero Banner & Table Greeting */}
        <div className="bg-gradient-to-r from-red-600 via-orange-600 to-amber-500 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-red-500/10 mb-8 relative overflow-hidden">
          <div className="relative z-10 max-w-xl">
            <span className="inline-flex items-center space-x-1.5 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
              <Sparkles size={14} />
              <span>Dine-In Experience</span>
            </span>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
              Delicious Food, Made Fresh For Table {currentTable}
            </h1>
            <p className="mt-2 text-white/90 text-sm sm:text-base font-medium">
              Browse our curated menu, customize your order, and ring the waiter anytime.
            </p>
          </div>
          <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center mb-6">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
              <Search size={18} />
            </div>
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes, burgers, beverages..."
              className="w-full bg-white pl-10 pr-4 py-2.5 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 text-sm font-medium shadow-xs"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Quick Veg Toggle & Service Button */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setVegOnly(!vegOnly)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all border shadow-xs ${
                vegOnly 
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700' 
                  : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <div className={`w-3 h-3 rounded-full border-2 ${vegOnly ? 'border-emerald-600 bg-emerald-600' : 'border-gray-400'}`} />
              <span>Veg Only</span>
            </button>

            <button
              onClick={() => setIsServiceModalOpen(true)}
              className="flex items-center space-x-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold bg-white border border-gray-200 text-rose-600 hover:bg-rose-50 transition-all shadow-xs"
            >
              <Bell size={16} />
              <span>Call Waiter</span>
            </button>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex overflow-x-auto space-x-2 pb-3 mb-6 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`whitespace-nowrap px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
                activeCategory === cat
                  ? 'bg-red-600 text-white shadow-md shadow-red-600/20 scale-102'
                  : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        {filteredMenu.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredMenu.map((item) => (
              <FoodCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-xs">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4 text-gray-400">
              <Utensils size={28} />
            </div>
            <h3 className="text-lg font-bold text-gray-800">No dishes found</h3>
            <p className="text-gray-400 text-sm mt-1">Try clearing your search or selecting another category</p>
          </div>
        )}
      </main>

      {/* Floating Bottom Cart / Orders Bar */}
      <div className="fixed bottom-4 left-4 right-4 max-w-lg mx-auto z-30 flex items-center space-x-2">
        {cartItems.length > 0 && (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={() => setIsCartOpen(true)}
            className="flex-1 bg-gray-900 text-white rounded-2xl p-3.5 px-5 flex justify-between items-center shadow-2xl cursor-pointer hover:bg-black transition-all"
          >
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-red-600 flex items-center justify-center font-black text-sm">
                {cartItems.reduce((acc, i) => acc + i.quantity, 0)}
              </div>
              <div>
                <p className="text-xs text-gray-300 font-medium">Cart for Table {currentTable}</p>
                <p className="text-base font-black">₹{grandTotal}</p>
              </div>
            </div>
            <button className="bg-white text-gray-900 font-bold px-4 py-2 rounded-xl text-xs flex items-center space-x-1">
              <span>View Cart</span>
              <span>→</span>
            </button>
          </motion.div>
        )}

        {/* View Placed Orders Button */}
        {myOrders.length > 0 && (
          <button
            onClick={() => setIsOrdersOpen(true)}
            className="bg-white border border-gray-200 text-gray-800 font-bold p-3.5 px-4 rounded-2xl shadow-xl hover:bg-gray-50 flex items-center space-x-1.5 transition-all text-xs"
          >
            <ClipboardList size={18} className="text-red-600" />
            <span className="hidden sm:inline">Active</span>
            <span>Orders ({myOrders.length})</span>
          </button>
        )}
      </div>

      {/* CART DRAWER / MODAL */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10"
            >
              {/* Header */}
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-black text-gray-900">Your Cart</h2>
                  <p className="text-xs text-gray-500 font-medium">Table {currentTable} • {cartItems.length} items</p>
                </div>
                <button 
                  onClick={() => setIsCartOpen(false)}
                  className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Items List */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3.5 bg-gray-50 rounded-2xl border border-gray-100">
                    <div className="flex-1 mr-3">
                      <h4 className="font-bold text-sm text-gray-900 line-clamp-1">{item.name}</h4>
                      <p className="text-xs font-semibold text-gray-400">₹{item.price} each</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="flex items-center bg-white rounded-xl p-1 border border-gray-200">
                        <button 
                          onClick={() => removeFromCart(item.id)}
                          className="w-6 h-6 rounded-lg bg-gray-100 flex items-center justify-center text-gray-700 hover:bg-gray-200 active:scale-95"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="w-6 text-center font-bold text-xs">{item.quantity}</span>
                        <button 
                          onClick={() => addToCart(item)}
                          className="w-6 h-6 rounded-lg bg-red-600 text-white flex items-center justify-center active:scale-95 hover:bg-red-700"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <span className="font-black text-sm text-gray-900 w-14 text-right">
                        ₹{item.price * item.quantity}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Bill Details & Order Submission */}
              <div className="p-5 bg-gray-50 border-t border-gray-100 space-y-3">
                <div className="space-y-1.5 text-xs font-medium text-gray-600">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-bold text-gray-900">₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST (5%)</span>
                    <span className="font-bold text-gray-900">₹{tax}</span>
                  </div>
                  <div className="flex justify-between text-sm font-black text-gray-900 pt-2 border-t border-gray-200">
                    <span>Grand Total</span>
                    <span className="text-base text-red-600">₹{grandTotal}</span>
                  </div>
                </div>

                <button
                  onClick={handlePlaceOrder}
                  disabled={orderPlacing || cartItems.length === 0}
                  className="w-full bg-red-600 hover:bg-red-700 active:scale-98 disabled:opacity-60 text-white font-bold py-3.5 rounded-2xl transition-all shadow-lg shadow-red-600/20 flex items-center justify-center space-x-2"
                >
                  {orderPlacing ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Sparkles size={18} />
                      <span>Confirm & Place Order (₹{grandTotal})</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ACTIVE ORDERS TRACKING MODAL */}
      <AnimatePresence>
        {isOrdersOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setIsOrdersOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 z-10 max-h-[85vh] flex flex-col"
            >
              <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                <div>
                  <h3 className="text-xl font-black text-gray-900">Table {currentTable} Orders</h3>
                  <p className="text-xs text-gray-500 font-medium">Live Kitchen Tracking</p>
                </div>
                <button 
                  onClick={() => setIsOrdersOpen(false)}
                  className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-4 space-y-4">
                {myOrders.map(order => (
                  <div key={order.id} className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="font-black text-base text-gray-900">{order.order_code}</span>
                        <span className="ml-2 text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-white border border-gray-200">
                          {order.status}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-gray-900">₹{order.total}</span>
                    </div>

                    <ul className="space-y-1 my-2 text-xs text-gray-600">
                      {order.items?.map((it, i) => (
                        <li key={i} className="flex justify-between">
                          <span>{it.quantity}x {it.name}</span>
                          <span>₹{it.price * it.quantity}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Status Tracker */}
                    <div className="mt-3 pt-3 border-t border-gray-200/60 flex items-center justify-between text-[11px] font-bold text-gray-500">
                      <span className={order.status === 'new' ? 'text-blue-600 font-black' : ''}>1. Received</span>
                      <span>→</span>
                      <span className={order.status === 'preparing' ? 'text-orange-600 font-black' : ''}>2. Cooking</span>
                      <span>→</span>
                      <span className={order.status === 'ready' ? 'text-emerald-600 font-black' : ''}>3. Ready</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SERVICE REQUEST / CALL WAITER MODAL */}
      <AnimatePresence>
        {isServiceModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setIsServiceModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 z-10"
            >
              <div className="text-center mb-6">
                <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
                  <Bell size={24} />
                </div>
                <h3 className="text-xl font-black text-gray-900">Need Assistance?</h3>
                <p className="text-xs text-gray-500 font-medium">Select a service for Table {currentTable}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleRequestService('waiter')}
                  className="p-4 bg-gray-50 hover:bg-rose-50 hover:border-rose-200 border border-gray-100 rounded-2xl flex flex-col items-center justify-center text-center transition-all group"
                >
                  <Utensils size={24} className="text-gray-600 group-hover:text-rose-600 mb-2" />
                  <span className="text-xs font-bold text-gray-800">Call Waiter</span>
                </button>

                <button
                  onClick={() => handleRequestService('water')}
                  className="p-4 bg-gray-50 hover:bg-blue-50 hover:border-blue-200 border border-gray-100 rounded-2xl flex flex-col items-center justify-center text-center transition-all group"
                >
                  <GlassWater size={24} className="text-gray-600 group-hover:text-blue-600 mb-2" />
                  <span className="text-xs font-bold text-gray-800">Need Water</span>
                </button>

                <button
                  onClick={() => handleRequestService('condiments')}
                  className="p-4 bg-gray-50 hover:bg-amber-50 hover:border-amber-200 border border-gray-100 rounded-2xl flex flex-col items-center justify-center text-center transition-all group"
                >
                  <Sparkles size={24} className="text-gray-600 group-hover:text-amber-600 mb-2" />
                  <span className="text-xs font-bold text-gray-800">Condiments</span>
                </button>

                <button
                  onClick={() => handleRequestService('bill')}
                  className="p-4 bg-gray-50 hover:bg-emerald-50 hover:border-emerald-200 border border-gray-100 rounded-2xl flex flex-col items-center justify-center text-center transition-all group"
                >
                  <ReceiptText size={24} className="text-gray-600 group-hover:text-emerald-600 mb-2" />
                  <span className="text-xs font-bold text-gray-800">Request Bill</span>
                </button>
              </div>

              <button
                onClick={() => setIsServiceModalOpen(false)}
                className="w-full mt-4 py-2.5 text-xs font-bold text-gray-400 hover:text-gray-600"
              >
                Cancel
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ORDER SUCCESS POPUP */}
      <AnimatePresence>
        {orderSuccess && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setOrderSuccess(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 text-center z-10"
            >
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={32} />
              </div>
              <h3 className="text-2xl font-black text-gray-900">Order Placed!</h3>
              <p className="text-sm text-gray-500 mt-1">
                Order <span className="font-bold text-gray-800">{orderSuccess.order_code}</span> sent to the kitchen.
              </p>
              <div className="my-4 p-3 bg-gray-50 rounded-2xl text-xs font-medium text-gray-600">
                Table: <span className="font-bold text-gray-900">{orderSuccess.table_id}</span> • Total: <span className="font-bold text-red-600">₹{orderSuccess.total}</span>
              </div>
              <button
                onClick={() => {
                  setOrderSuccess(null);
                  setIsOrdersOpen(true);
                }}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-2xl text-xs shadow-md shadow-red-600/20"
              >
                Track Order Live
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
