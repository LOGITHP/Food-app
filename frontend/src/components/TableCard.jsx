import React from 'react';
import { Clock, User } from 'lucide-react';

export default function TableCard({ table, onClick }) {
  const getStatusStyles = (status) => {
    switch (status) {
      case 'seated': return 'bg-status-seated-bg text-status-seated-text border-status-seated-text/20';
      case 'waiting': return 'bg-status-waiting-bg text-status-waiting-text border-status-waiting-text/20';
      case 'help_needed': return 'bg-status-help-bg text-status-help-text border-status-help-text/20 animate-pulse';
      case 'open':
      default: return 'bg-white border-gray-200 text-gray-600';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'seated': return 'Occupied';
      case 'waiting': return 'Waiting Food';
      case 'help_needed': return 'Needs Help';
      case 'open':
      default: return 'Open';
    }
  };

  return (
    <div 
      onClick={onClick}
      className={`relative p-5 rounded-3xl border-2 cursor-pointer transition-all hover:shadow-md ${getStatusStyles(table.status)}`}
    >
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-xl font-bold">{table.table_number}</h3>
        {table.status !== 'open' && (
          <div className="flex items-center text-xs font-medium bg-white/50 backdrop-blur-sm px-2 py-1 rounded-lg">
            <Clock size={12} className="mr-1" />
            24m
          </div>
        )}
      </div>
      
      <div className="mt-auto pt-4 border-t border-black/5 flex items-center justify-between">
        <span className="text-sm font-semibold">{getStatusLabel(table.status)}</span>
        {table.status !== 'open' && <User size={16} />}
      </div>
    </div>
  );
}
