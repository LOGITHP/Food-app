import React, { useState, useEffect, useContext } from 'react';
import axiosClient from '../api/axiosClient';
import FoodCard from '../components/FoodCard';
import { CartContext } from '../context/CartContext';
import { Home, Menu as MenuIcon, Bell, ClipboardList, ShoppingCart } from 'lucide-react';

export default function CustomerMenu() {
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const { cartItems, getSubtotal } = useContext(CartContext);
  
  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const response = await axiosClient.get('/menu');
        setMenuItems(response.data);
        const cats = ['All', ...new Set(response.data.map(item => item.category))];
        setCategories(cats);
      } catch (error) {
        console.error("Failed to fetch menu", error);
      }
    };
    fetchMenu();
  }, []);

  const filteredMenu = activeCategory === 'All' 
    ? menuItems 
    : menuItems.filter(item => item.category === activeCategory);

  const requestService = async (type) => {
    try {
      await axiosClient.post('/services', { table_number: 'T1', type });
      alert(`Requested ${type} service`);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-white px-4 pt-8 pb-4 shadow-sm sticky top-0 z-10">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Good Evening 👋</h1>
            <p className="text-gray-500 text-sm">Table 1 • 2 Guests</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center font-bold text-primary">T1</div>
        </div>
        
        {/* Categories */}
        <div className="flex overflow-x-auto hide-scrollbar space-x-3 pb-2 -mx-4 px-4">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-medium transition-colors ${
                activeCategory === cat 
                  ? 'bg-primary text-white shadow-md' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Grid */}
      <div className="p-4 grid grid-cols-2 gap-4">
        {filteredMenu.map(item => (
          <FoodCard key={item.id} item={item} />
        ))}
      </div>

      {/* Floating Cart Indicator */}
      {cartItems.length > 0 && (
        <div className="fixed bottom-24 left-4 right-4 bg-gray-900 text-white rounded-2xl p-4 flex justify-between items-center shadow-lg z-20">
          <div>
            <p className="text-sm font-medium opacity-80">{cartItems.length} items added</p>
            <p className="font-bold">₹{getSubtotal()}</p>
          </div>
          <button className="bg-white text-gray-900 px-5 py-2 rounded-xl font-medium text-sm">
            View Cart
          </button>
        </div>
      )}

      {/* Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 pb-safe pt-2 px-6 flex justify-between items-center z-30">
        <button className="flex flex-col items-center p-2 text-primary">
          <Home size={24} />
          <span className="text-[10px] mt-1 font-medium">Home</span>
        </button>
        <button className="flex flex-col items-center p-2 text-gray-400">
          <MenuIcon size={24} />
          <span className="text-[10px] mt-1 font-medium">Menu</span>
        </button>
        <div className="relative -top-5">
          <button 
            onClick={() => requestService('waiter')}
            className="w-14 h-14 rounded-full bg-status-help-text text-white shadow-lg flex items-center justify-center"
          >
            <Bell size={24} />
          </button>
        </div>
        <button className="flex flex-col items-center p-2 text-gray-400">
          <ClipboardList size={24} />
          <span className="text-[10px] mt-1 font-medium">Orders</span>
        </button>
        <button className="flex flex-col items-center p-2 text-gray-400 relative">
          <ShoppingCart size={24} />
          {cartItems.length > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-primary rounded-full text-[10px] text-white flex items-center justify-center font-bold">
              {cartItems.length}
            </span>
          )}
          <span className="text-[10px] mt-1 font-medium">Cart</span>
        </button>
      </div>
    </div>
  );
}
