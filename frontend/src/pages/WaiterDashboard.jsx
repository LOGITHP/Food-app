import React, { useState, useEffect } from 'react';
import axiosClient from '../api/axiosClient';
import TableCard from '../components/TableCard';
import { Bell, CheckCircle } from 'lucide-react';

export default function WaiterDashboard() {
  const [tables, setTables] = useState([]);
  const [serviceRequests, setServiceRequests] = useState([]);

  const fetchData = async () => {
    try {
      const tablesRes = await axiosClient.get('/tables');
      setTables(tablesRes.data);
      const reqRes = await axiosClient.get('/services?status=pending');
      setServiceRequests(reqRes.data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const resolveRequest = async (id) => {
    try {
      await axiosClient.put(`/services/${id}/resolve`);
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Sidebar for Service Requests */}
      <div className="w-full md:w-80 bg-white border-r border-gray-200 h-screen overflow-y-auto p-6 hidden md:block">
        <h2 className="text-xl font-bold mb-6 flex items-center">
          <Bell className="mr-2 text-status-help-text" /> 
          Pending Help
          {serviceRequests.length > 0 && (
            <span className="ml-2 bg-status-help-text text-white text-xs px-2 py-1 rounded-full">{serviceRequests.length}</span>
          )}
        </h2>
        
        <div className="space-y-4">
          {serviceRequests.map(req => (
            <div key={req.id} className="bg-status-help-bg border border-status-help-text/20 p-4 rounded-2xl">
              <div className="flex justify-between items-start mb-2">
                <span className="font-bold text-gray-900">{req.table_number}</span>
                <span className="text-xs text-gray-500 font-medium">Just now</span>
              </div>
              <p className="text-status-help-text font-medium mb-3 capitalize">Needs {req.type}</p>
              <button 
                onClick={() => resolveRequest(req.id)}
                className="w-full bg-white text-gray-700 py-2 rounded-xl text-sm font-medium border border-gray-200 shadow-sm flex justify-center items-center hover:bg-gray-50 transition-colors"
              >
                <CheckCircle size={16} className="mr-2 text-status-ready-text" />
                Resolve
              </button>
            </div>
          ))}
          {serviceRequests.length === 0 && (
            <p className="text-gray-400 text-sm text-center py-8">All clear! No pending requests.</p>
          )}
        </div>
      </div>

      {/* Main Table Grid */}
      <div className="flex-1 p-6 h-screen overflow-y-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Floor Overview</h1>
            <p className="text-gray-500 mt-1">Manage tables and orders</p>
          </div>
          <div className="flex space-x-2">
            <span className="px-3 py-1 bg-white border rounded-lg text-sm font-medium text-gray-600">Total: {tables.length}</span>
            <span className="px-3 py-1 bg-status-seated-bg text-status-seated-text border-status-seated-text/20 border rounded-lg text-sm font-medium">Occupied: {tables.filter(t => t.status !== 'open').length}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {tables.map(table => (
            <TableCard key={table.id} table={table} />
          ))}
        </div>
      </div>
    </div>
  );
}
