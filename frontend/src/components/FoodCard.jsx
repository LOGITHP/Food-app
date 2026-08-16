import React, { useContext } from 'react';
import { Plus, Minus, Flame } from 'lucide-react';
import { CartContext } from '../context/CartContext';

export default function FoodCard({ item }) {
  const { cartItems, addToCart, removeFromCart } = useContext(CartContext);
  
  const cartItem = cartItems.find(i => i.id === item.id);
  const quantity = cartItem ? cartItem.quantity : 0;

  return (
    <div className="bg-white rounded-3xl p-3.5 sm:p-4 shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 flex flex-col h-full group">
      {/* Image & Veg Indicator */}
      <div className="relative aspect-4/3 rounded-2xl overflow-hidden mb-3.5 bg-gray-100">
        <img 
          src={item.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80'} 
          alt={item.name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80';
          }}
        />
        <div className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur-md px-2 py-1 rounded-xl shadow-xs flex items-center">
          <div className={`w-3 h-3 rounded-full mr-1.5 border-2 flex items-center justify-center ${
            item.is_veg ? 'border-emerald-600 bg-emerald-100' : 'border-rose-600 bg-rose-100'
          }`}>
            <div className={`w-1.5 h-1.5 rounded-full ${item.is_veg ? 'bg-emerald-600' : 'bg-rose-600'}`}></div>
          </div>
          <span className="text-[10px] font-bold text-gray-700">{item.is_veg ? 'VEG' : 'NON-VEG'}</span>
        </div>
      </div>
      
      {/* Title & Category */}
      <div className="flex-1 mb-2">
        <h3 className="font-bold text-gray-900 text-sm sm:text-base leading-tight mb-1 line-clamp-1">{item.name}</h3>
        <p className="text-gray-400 text-xs font-medium">{item.category}</p>
      </div>
      
      {/* Price & Add to Cart Controls */}
      <div className="flex items-center justify-between pt-2 border-t border-gray-50 mt-auto">
        <div className="flex flex-col">
          <span className="text-[10px] text-gray-400 font-semibold uppercase">Price</span>
          <span className="font-extrabold text-base sm:text-lg text-gray-900">₹{item.price}</span>
        </div>
        
        {quantity > 0 ? (
          <div className="flex items-center bg-gray-100 rounded-full p-1 border border-gray-200">
            <button 
              onClick={() => removeFromCart(item.id)}
              className="w-7 h-7 rounded-full bg-white shadow-xs flex items-center justify-center text-gray-700 hover:bg-gray-50 active:scale-95 transition-all"
            >
              <Minus size={14} />
            </button>
            <span className="w-7 text-center font-bold text-xs sm:text-sm text-gray-900">{quantity}</span>
            <button 
              onClick={() => addToCart(item)}
              className="w-7 h-7 rounded-full bg-red-600 text-white shadow-xs flex items-center justify-center active:scale-95 hover:bg-red-700 transition-all"
            >
              <Plus size={14} />
            </button>
          </div>
        ) : (
          <button 
            onClick={() => addToCart(item)}
            className="bg-red-50 hover:bg-red-600 text-red-600 hover:text-white px-4 py-2 rounded-2xl font-bold transition-all duration-200 text-xs sm:text-sm flex items-center space-x-1 active:scale-95 shadow-xs"
          >
            <Plus size={14} className="mr-0.5" />
            <span>Add</span>
          </button>
        )}
      </div>
    </div>
  );
}
