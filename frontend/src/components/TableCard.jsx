import React from 'react';
import { Users, AlertTriangle, Utensils, CheckCircle2 } from 'lucide-react';

export default function TableCard({ table, onClick }) {
  const getStatusStyles = (status) => {
    switch (status) {
      case 'seated': 
        return 'bg-blue-50/70 border-blue-200 text-blue-900 shadow-blue-500/5 hover:border-blue-300';
      case 'waiting': 
        return 'bg-amber-50/70 border-amber-200 text-amber-900 shadow-amber-500/5 hover:border-amber-300';
      case 'help_needed': 
        return 'bg-rose-50 border-rose-300 text-rose-900 animate-pulse shadow-rose-500/10 hover:border-rose-400';
      case 'cleaned':
        return 'bg-emerald-50/60 border-emerald-200 text-emerald-900 hover:border-emerald-300';
      case 'open':
      default: 
        return 'bg-white border-gray-200/80 text-gray-700 hover:border-gray-300 hover:shadow-md';
    }
  };

  const getBadgeStyle = (status) => {
    switch (status) {
      case 'seated': return 'bg-blue-100 text-blue-700';
      case 'waiting': return 'bg-amber-100 text-amber-700';
      case 'help_needed': return 'bg-rose-100 text-rose-700';
      case 'cleaned': return 'bg-emerald-100 text-emerald-700';
      case 'open':
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'seated': return 'Occupied';
      case 'waiting': return 'Waiting Food';
      case 'help_needed': return 'Needs Help';
      case 'cleaned': return 'Ready / Clean';
      case 'open':
      default: return 'Available';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'seated': return <Users size={14} />;
      case 'waiting': return <Utensils size={14} />;
      case 'help_needed': return <AlertTriangle size={14} className="text-rose-600 animate-bounce" />;
      case 'cleaned': return <CheckCircle2 size={14} />;
      default: return <span className="w-2 h-2 rounded-full bg-gray-400" />;
    }
  };

  return (
    <div 
      onClick={onClick}
      className={`relative p-4 sm:p-5 rounded-3xl border-2 cursor-pointer transition-all duration-200 flex flex-col justify-between h-36 ${getStatusStyles(table.status)}`}
    >
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-xl font-black tracking-tight">{table.table_number}</h3>
          <span className="text-[10px] text-gray-400 font-semibold">Table</span>
        </div>
        <div className={`flex items-center space-x-1 text-[11px] font-bold px-2.5 py-1 rounded-xl ${getBadgeStyle(table.status)}`}>
          {getStatusIcon(table.status)}
          <span className="ml-1">{getStatusLabel(table.status)}</span>
        </div>
      </div>
      
      <div className="pt-3 border-t border-black/5 flex items-center justify-between text-xs font-semibold text-gray-500">
        <span>Click to Manage</span>
        <span className="text-primary font-bold">→</span>
      </div>
    </div>
  );
}
