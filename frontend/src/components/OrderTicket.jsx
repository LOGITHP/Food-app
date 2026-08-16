import React from 'react';
import { Clock, CheckCircle2, Flame, BellRing, Sparkles } from 'lucide-react';

export default function OrderTicket({ order, onAction }) {
  const getTicketStyles = (status) => {
    switch (status) {
      case 'preparing': 
        return 'border-orange-300 bg-orange-50/50 shadow-orange-500/5';
      case 'ready': 
        return 'border-emerald-300 bg-emerald-50/50 shadow-emerald-500/5';
      default: 
        return 'border-gray-200 bg-white shadow-gray-500/5'; // new
    }
  };

  const getBadgeColor = (status) => {
    switch (status) {
      case 'preparing': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'ready': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      default: return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  const formattedTime = (isoString) => {
    if (!isoString) return 'Just now';
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'Just now';
    }
  };

  return (
    <div className={`p-4 rounded-3xl border-2 transition-all duration-200 shadow-sm ${getTicketStyles(order.status)}`}>
      {/* Header */}
      <div className="flex justify-between items-start mb-3 pb-3 border-b border-black/5">
        <div>
          <div className="flex items-center space-x-2">
            <span className="font-black text-lg text-gray-900 tracking-tight">{order.order_code}</span>
            <span className="text-xs bg-gray-900 text-white px-2.5 py-0.5 rounded-lg font-bold">
              {order.table_id ? `Table ${order.table_id}` : 'Takeaway'}
            </span>
          </div>
          <span className={`inline-block mt-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${getBadgeColor(order.status)}`}>
            {order.status}
          </span>
        </div>
        
        <div className="flex items-center text-xs text-gray-400 font-semibold bg-white px-2 py-1 rounded-xl border border-gray-100">
          <Clock size={12} className="mr-1 text-gray-400" />
          {formattedTime(order.created_at)}
        </div>
      </div>
      
      {/* Order Items */}
      <ul className="space-y-2 mb-4 bg-white/70 rounded-2xl p-3 border border-black/5">
        {order.items?.map((item, idx) => (
          <li key={idx} className="flex justify-between items-center text-sm">
            <span className="font-semibold text-gray-800">
              <span className="inline-block bg-red-100 text-red-700 px-1.5 py-0.5 rounded-md font-bold text-xs mr-2">
                {item.quantity}x
              </span>
              {item.name}
            </span>
            <span className="text-xs text-gray-500 font-medium">₹{item.price * item.quantity}</span>
          </li>
        ))}
      </ul>

      {/* Bill Total preview */}
      <div className="flex justify-between items-center text-xs text-gray-500 px-1 mb-3 font-semibold">
        <span>Total Amount</span>
        <span className="font-black text-sm text-gray-900">₹{order.total || order.subtotal || 0}</span>
      </div>
      
      {/* Action Buttons */}
      {order.status === 'new' && (
        <button 
          onClick={() => onAction('preparing')}
          className="w-full bg-orange-500 hover:bg-orange-600 active:scale-98 text-white py-2.5 rounded-2xl text-xs font-bold transition-all shadow-md shadow-orange-500/20 flex items-center justify-center space-x-1.5"
        >
          <Flame size={16} />
          <span>Start Preparing</span>
        </button>
      )}
      
      {order.status === 'preparing' && (
        <button 
          onClick={() => onAction('ready')}
          className="w-full bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white py-2.5 rounded-2xl text-xs font-bold transition-all shadow-md shadow-emerald-600/20 flex items-center justify-center space-x-1.5"
        >
          <BellRing size={16} />
          <span>Mark as Ready</span>
        </button>
      )}

      {order.status === 'ready' && (
        <button 
          onClick={() => onAction('served')}
          className="w-full bg-gray-900 hover:bg-black active:scale-98 text-white py-2.5 rounded-2xl text-xs font-bold transition-all shadow-md shadow-black/20 flex items-center justify-center space-x-1.5"
        >
          <CheckCircle2 size={16} />
          <span>Mark as Served / Done</span>
        </button>
      )}
    </div>
  );
}
