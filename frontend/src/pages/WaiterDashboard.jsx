import React, { useState, useEffect } from 'react';
import axiosClient from '../api/axiosClient';
import TableCard from '../components/TableCard';
import Navbar from '../components/Navbar';
import { Bell, CheckCircle2, Plus, Users, Utensils, AlertTriangle, X, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function WaiterDashboard() {
  const [tables, setTables] = useState([]);
  const [serviceRequests, setServiceRequests] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [tableOrders, setTableOrders] = useState([]);
  const [isAddTableOpen, setIsAddTableOpen] = useState(false);
  const [newTableNumber, setNewTableNumber] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    try {
      const [tablesRes, reqRes] = await Promise.all([
        axiosClient.get('/tables'),
        axiosClient.get('/services?status=pending')
      ]);
      setTables(tablesRes.data);
      setServiceRequests(reqRes.data);
    } catch (e) {
      console.error("Error fetching waiter data", e);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 4000);
    return () => clearInterval(interval);
  }, []);

  // Fetch orders for selected table
  const handleSelectTable = async (table) => {
    setSelectedTable(table);
    try {
      const res = await axiosClient.get(`/orders?table_id=${table.table_number}`);
      setTableOrders(res.data);
    } catch (e) {
      console.error("Failed to fetch table orders", e);
      setTableOrders([]);
    }
  };

  const resolveRequest = async (id) => {
    try {
      await axiosClient.put(`/services/${id}/resolve`);
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const updateTableStatus = async (tableId, newStatus) => {
    try {
      await axiosClient.put(`/tables/${tableId}/status`, { status: newStatus });
      if (selectedTable) {
        setSelectedTable(prev => ({ ...prev, status: newStatus }));
      }
      fetchData();
    } catch (e) {
      console.error(e);
      alert("Could not update table status");
    }
  };

  const handleAddTable = async (e) => {
    e.preventDefault();
    if (!newTableNumber) return;
    try {
      await axiosClient.post('/tables', { table_number: newTableNumber, status: 'open' });
      setNewTableNumber('');
      setIsAddTableOpen(false);
      fetchData();
    } catch (e) {
      alert("Table already exists or could not be created");
    }
  };

  const occupiedCount = tables.filter(t => t.status === 'seated' || t.status === 'waiting').length;
  const helpCount = tables.filter(t => t.status === 'help_needed').length;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col selection:bg-blue-500 selection:text-white">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 gap-6">
        {/* Sidebar: Service Requests */}
        <div className="w-full md:w-80 bg-white rounded-3xl border border-gray-200/80 p-5 shadow-sm h-fit">
          <div className="flex justify-between items-center mb-5 pb-3 border-b border-gray-100">
            <h2 className="text-lg font-black text-gray-900 flex items-center">
              <Bell className="mr-2 text-rose-500" size={20} />
              Service Calls
            </h2>
            {serviceRequests.length > 0 && (
              <span className="bg-rose-500 text-white text-xs font-black px-2.5 py-0.5 rounded-full animate-bounce">
                {serviceRequests.length}
              </span>
            )}
          </div>

          <div className="space-y-3 max-h-[70vh] overflow-y-auto">
            {serviceRequests.map((req) => (
              <div key={req.id} className="bg-rose-50 border border-rose-200/70 p-4 rounded-2xl">
                <div className="flex justify-between items-start mb-1.5">
                  <span className="font-black text-gray-900 text-base">{req.table_number}</span>
                  <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider bg-rose-100 px-2 py-0.5 rounded-md">
                    {req.type}
                  </span>
                </div>
                <p className="text-xs text-gray-600 font-medium mb-3">
                  Customer requested <strong className="text-rose-700">{req.type}</strong> assistance
                </p>
                <button
                  onClick={() => resolveRequest(req.id)}
                  className="w-full bg-white hover:bg-rose-600 text-gray-800 hover:text-white border border-rose-200 py-2 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center space-x-1.5"
                >
                  <CheckCircle2 size={14} className="text-emerald-600" />
                  <span>Mark as Attended</span>
                </button>
              </div>
            ))}

            {serviceRequests.length === 0 && (
              <div className="text-center py-8">
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-2">
                  <CheckCircle2 size={24} />
                </div>
                <p className="text-xs font-bold text-gray-500">All clear!</p>
                <p className="text-[11px] text-gray-400">No active customer assistance calls</p>
              </div>
            )}
          </div>
        </div>

        {/* Main Floor Overview Grid */}
        <div className="flex-1 flex flex-col">
          {/* Header Controls & Stats */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3">
            <div>
              <h1 className="text-2xl font-black text-gray-900 tracking-tight">Floor Management</h1>
              <p className="text-xs font-medium text-gray-500">Live Dine-in Tables & Service Status</p>
            </div>

            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <span className="px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-700 shadow-xs">
                Total: {tables.length}
              </span>
              <span className="px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-xl text-xs font-bold text-blue-700 shadow-xs">
                Occupied: {occupiedCount}
              </span>
              {helpCount > 0 && (
                <span className="px-3 py-1.5 bg-rose-50 border border-rose-200 rounded-xl text-xs font-bold text-rose-700 animate-pulse shadow-xs">
                  Help: {helpCount}
                </span>
              )}
              <button
                onClick={() => setIsAddTableOpen(true)}
                className="ml-auto sm:ml-2 bg-gray-900 hover:bg-black text-white px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1 shadow-md transition-all"
              >
                <Plus size={14} />
                <span>Add Table</span>
              </button>
            </div>
          </div>

          {/* Tables Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {tables.map((table) => (
              <TableCard 
                key={table.id} 
                table={table} 
                onClick={() => handleSelectTable(table)} 
              />
            ))}
          </div>
        </div>
      </div>

      {/* TABLE DETAIL & STATUS MANAGEMENT MODAL */}
      <AnimatePresence>
        {selectedTable && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedTable(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 z-10 max-h-[85vh] flex flex-col"
            >
              <div className="flex justify-between items-start pb-4 border-b border-gray-100">
                <div>
                  <h3 className="text-2xl font-black text-gray-900">Table {selectedTable.table_number}</h3>
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Status: {selectedTable.status}</span>
                </div>
                <button
                  onClick={() => setSelectedTable(null)}
                  className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Status Update Quick Buttons */}
              <div className="my-4">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Set Table Status</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => updateTableStatus(selectedTable.id, 'open')}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                      selectedTable.status === 'open' ? 'bg-gray-900 text-white border-black' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    🟢 Available / Open
                  </button>
                  <button
                    onClick={() => updateTableStatus(selectedTable.id, 'seated')}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                      selectedTable.status === 'seated' ? 'bg-blue-600 text-white border-blue-600' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                    }`}
                  >
                    🔵 Seated / Occupied
                  </button>
                  <button
                    onClick={() => updateTableStatus(selectedTable.id, 'waiting')}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                      selectedTable.status === 'waiting' ? 'bg-amber-500 text-white border-amber-500' : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                    }`}
                  >
                    🟡 Waiting Food
                  </button>
                  <button
                    onClick={() => updateTableStatus(selectedTable.id, 'cleaned')}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                      selectedTable.status === 'cleaned' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    }`}
                  >
                    ✨ Cleaned & Ready
                  </button>
                </div>
              </div>

              {/* Table Active Orders */}
              <div className="flex-1 overflow-y-auto border-t border-gray-100 pt-3">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                  Active Orders ({tableOrders.length})
                </h4>
                {tableOrders.length > 0 ? (
                  <div className="space-y-3">
                    {tableOrders.map((o) => (
                      <div key={o.id} className="bg-gray-50 p-3 rounded-2xl border border-gray-100 text-xs">
                        <div className="flex justify-between font-bold text-gray-900 mb-1">
                          <span>{o.order_code}</span>
                          <span className="capitalize text-red-600 font-extrabold">{o.status}</span>
                        </div>
                        <ul className="text-gray-600 space-y-0.5">
                          {o.items?.map((it, i) => (
                            <li key={i} className="flex justify-between">
                              <span>{it.quantity}x {it.name}</span>
                              <span>₹{it.price * it.quantity}</span>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-2 pt-1 border-t border-gray-200 flex justify-between font-black text-gray-900">
                          <span>Total</span>
                          <span>₹{o.total}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 py-4 text-center">No active orders placed for this table yet</p>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ADD TABLE MODAL */}
      <AnimatePresence>
        {isAddTableOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddTableOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-xs bg-white rounded-3xl shadow-2xl p-6 z-10"
            >
              <h3 className="text-xl font-black text-gray-900 mb-1">Add New Table</h3>
              <p className="text-xs text-gray-500 mb-4">Enter the table identifier (e.g., T11)</p>

              <form onSubmit={handleAddTable} className="space-y-4">
                <input
                  type="text"
                  value={newTableNumber}
                  onChange={(e) => setNewTableNumber(e.target.value)}
                  placeholder="e.g. T11"
                  required
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-2.5 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
                <div className="flex space-x-2">
                  <button
                    type="button"
                    onClick={() => setIsAddTableOpen(false)}
                    className="flex-1 py-2 rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-gray-900 text-white rounded-xl text-xs font-bold hover:bg-black shadow-sm"
                  >
                    Save Table
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
