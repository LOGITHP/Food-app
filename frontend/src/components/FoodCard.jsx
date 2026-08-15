import React, { useContext } from 'react';
import { Plus, Minus } from 'lucide-react';
import { CartContext } from '../context/CartContext';

export default function FoodCard({ item }) {
  const { cartItems, addToCart, removeFromCart } = useContext(CartContext);
  
  const cartItem = cartItems.find(i => i.id === item.id);
  const quantity = cartItem ? cartItem.quantity : 0;

  return (
    <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 flex flex-col h-full">
      <div className="relative aspect-square rounded-2xl overflow-hidden mb-4 bg-gray-100">
        <img 
          src={item.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'} 
          alt={item.name} 
          className="w-full h-full object-cover"
        />
        <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg shadow-sm flex items-center">
          <div className={`w-3 h-3 rounded-full mr-1.5 border-2 ${item.is_veg ? 'border-green-600 bg-green-100' : 'border-red-600 bg-red-100'}`}></div>
        </div>
      </div>
      
      <div className="flex-1">
        <h3 className="font-semibold text-gray-900 leading-tight mb-1">{item.name}</h3>
        <p className="text-gray-500 text-sm mb-3">{item.category}</p>
      </div>
      
      <div className="flex items-center justify-between mt-auto">
        <span className="font-bold text-lg">₹{item.price}</span>
        
        {quantity > 0 ? (
          <div className="flex items-center bg-gray-100 rounded-full p-1">
            <button 
              onClick={() => removeFromCart(item.id)}
              className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-600 active:scale-95"
            >
              <Minus size={16} />
            </button>
            <span className="w-8 text-center font-medium">{quantity}</span>
            <button 
              onClick={() => addToCart(item)}
              className="w-8 h-8 rounded-full bg-primary text-white shadow-sm flex items-center justify-center active:scale-95"
            >
              <Plus size={16} />
            </button>
          </div>
        ) : (
          <button 
            onClick={() => addToCart(item)}
            className="bg-primary/10 text-primary hover:bg-primary hover:text-white px-5 py-2 rounded-full font-medium transition-colors text-sm"
          >
            Add
          </button>
        )}
      </div>
    </div>
  );
}
