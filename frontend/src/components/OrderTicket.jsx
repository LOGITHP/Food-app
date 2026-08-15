import React from 'react';
import { Clock } from 'lucide-react';

export default function OrderTicket({ order, onAction }) {
  const getTicketStyles = (status) => {
    switch (status) {
      case 'preparing': return 'border-status-preparing-text/30 bg-status-preparing-bg';
      case 'ready': return 'border-status-ready-text/30 bg-status-ready-bg';
      default: return 'border-gray-200 bg-white'; // new
    }
  };

  return (
    <div className={`p-4 rounded-2xl border mb-4 shadow-sm ${getTicketStyles(order.status)}`}>
      <div className="flex justify-between items-center mb-3 pb-3 border-b border-black/10">
        <div>
          <span className="font-bold text-lg">{order.order_code}</span>
          <span className="ml-2 text-sm bg-black/5 px-2 py-0.5 rounded-md font-medium">
            {order.table_id || 'Takeaway'}
          </span>
        </div>
        <div className="flex items-center text-xs text-gray-500 font-medium">
          <Clock size={14} className="mr-1" /> 10m
        </div>
      </div>
      
      <ul className="space-y-2 mb-4">
        {order.items.map((item, idx) => (
          <li key={idx} className="flex justify-between text-sm">
            <span className="font-medium text-gray-800"><span className="text-primary mr-1">{item.quantity}x</span> {item.name}</span>
          </li>
        ))}
      </ul>
      
      {order.status === 'new' && (
        <button 
          onClick={() => onAction('preparing')}
          className="w-full bg-status-preparing-text text-white py-2 rounded-xl text-sm font-medium hover:opacity-90"
        >
          Start Preparing
        </button>
      )}
      
      {order.status === 'preparing' && (
        <button 
          onClick={() => onAction('ready')}
          className="w-full bg-status-ready-text text-white py-2 rounded-xl text-sm font-medium hover:opacity-90"
        >
          Mark Ready
        </button>
      )}
    </div>
  );
}
