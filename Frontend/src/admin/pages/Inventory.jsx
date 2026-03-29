import React, { useState, useEffect } from 'react';
import { Plus, Minus, Package, TrendingUp, TrendingDown, AlertTriangle, Search, Filter, Clock, Edit, History, BarChart3 } from 'lucide-react';
import { API_BASE_URL } from "../../config";

const Inventory = () => {
  const [products, setProducts] = useState([]);
  const [inventoryLogs, setInventoryLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [stockFilter, setStockFilter] = useState('all');
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [showLogsModal, setShowLogsModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [updateData, setUpdateData] = useState({
    product_id: '',
    change: '',
    reason: ''
  });


  
  // API endpoint configuration
  const API_URL = `${API_BASE_URL}/api/admin/inventory`;

  // Fetch products from backend
  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/adminproducts/Products?limit=100`);
      const data = await response.json();
      
      // Map pooja_products format to what Inventory.jsx expects
      const formattedProducts = (data.products || []).map(p => ({
        id: p.product_id,
        name: p.product_name,
        stock: parseInt(p.stock) || 0,
        price: parseFloat(p.price),
        category: p.category_name,
        low_stock_threshold: 10 // default
      }));
      setProducts(formattedProducts);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  // Fetch inventory logs from backend
  const fetchInventoryLogs = async () => {
    try {
      const response = await fetch(`${API_URL}/logs`);
      if (!response.ok) {
        throw new Error('Failed to fetch inventory logs');
      }
      const data = await response.json();
      setInventoryLogs(data);
    } catch (error) {
      console.error('Error fetching inventory logs:', error);
    }
  };

  // Load data on component mount
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([
        fetchProducts(),
        fetchInventoryLogs()
      ]);
      setLoading(false);
    };
    
    loadData();
  }, []);

  const getStockStatus = (product) => {
    if (product.stock === 0) return { status: 'out-of-stock', color: 'bg-red-100 text-red-800' };
    if (product.stock <= product.low_stock_threshold) return { status: 'low-stock', color: 'bg-yellow-100 text-yellow-800' };
    return { status: 'in-stock', color: 'bg-green-100 text-green-800' };
  };

  const handleUpdateStock = async () => {
    try {
      // Make API call to update inventory
      const response = await fetch(`${API_URL}/update`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          product_id: updateData.product_id,
          change: parseInt(updateData.change),
          reason: updateData.reason
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update inventory');
      }

      // Refresh data after successful update
      await Promise.all([
        fetchProducts(),
        fetchInventoryLogs()
      ]);
      
      setShowUpdateForm(false);
      setUpdateData({ product_id: '', change: '', reason: '' });
    } catch (error) {
      console.error('Error updating inventory:', error);
      // Fallback to local state update if API fails
      setProducts(products.map(p => 
        p.id === parseInt(updateData.product_id) 
          ? { ...p, stock: p.stock + parseInt(updateData.change) }
          : p
      ));
      
      // Add to logs locally
      const newLog = {
        id: inventoryLogs.length + 1,
        product_name: products.find(p => p.id === parseInt(updateData.product_id))?.name,
        product_id: parseInt(updateData.product_id),
        change: parseInt(updateData.change),
        reason: updateData.reason,
        created_at: new Date().toISOString()
      };
      setInventoryLogs([newLog, ...inventoryLogs]);
      
      setShowUpdateForm(false);
      setUpdateData({ product_id: '', change: '', reason: '' });
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.category.toLowerCase().includes(searchTerm.toLowerCase());
    const stockStatus = getStockStatus(product).status;
    const matchesFilter = stockFilter === 'all' || stockStatus === stockFilter;
    return matchesSearch && matchesFilter;
  });

  const totalProducts = products.length;
  const lowStockItems = products.filter(p => p.stock <= p.low_stock_threshold && p.stock > 0).length;
  const outOfStockItems = products.filter(p => p.stock === 0).length;
  const totalValue = products.reduce((sum, p) => sum + (p.stock * p.price), 0);

  const UpdateStockModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold mb-4">Update Inventory Stock</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Product</label>
            <select
              value={updateData.product_id}
              onChange={(e) => setUpdateData({...updateData, product_id: e.target.value})}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            >
              <option value="">Select a product</option>
              {products.map(product => (
                <option key={product.id} value={product.id}>
                  {product.name} (Current: {product.stock})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Stock Change</label>
            <input
              type="number"
              value={updateData.change}
              onChange={(e) => setUpdateData({...updateData, change: e.target.value})}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter change (+/-)"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Use positive numbers to add stock, negative to reduce</p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Reason</label>
            <select
              value={updateData.reason}
              onChange={(e) => setUpdateData({...updateData, reason: e.target.value})}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            >
              <option value="">Select reason</option>
              <option value="New stock arrival">New stock arrival</option>
              <option value="Sale order fulfillment">Sale order fulfillment</option>
              <option value="Bulk order shipment">Bulk order shipment</option>
              <option value="Damaged item removal">Damaged item removal</option>
              <option value="Return to inventory">Return to inventory</option>
              <option value="Stock adjustment">Stock adjustment</option>
              <option value="Restock from supplier">Restock from supplier</option>
            </select>
          </div>
          <div className="flex gap-2 pt-4">
            <button
              onClick={() => {
                setShowUpdateForm(false);
                setUpdateData({ product_id: '', change: '', reason: '' });
              }}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleUpdateStock}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              disabled={!updateData.product_id || !updateData.change || !updateData.reason}
            >
              Update Stock
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const InventoryLogsModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Inventory Activity Logs</h3>
          <button 
            onClick={() => setShowLogsModal(false)}
            className="text-gray-500 hover:text-gray-700 text-xl"
          >
            ×
          </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Change</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reason</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {inventoryLogs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{log.product_name}</td>
                  <td className="px-4 py-3">
                    <span className={`flex items-center gap-1 ${log.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {log.change > 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                      {log.change > 0 ? '+' : ''}{log.change}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{log.reason}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {new Date(log.created_at).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-4 bg-slate-50/50 min-h-screen">
      {/* Header */}
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-medium text-slate-900 tracking-tight">
            Inventory <span className="text-slate-400">Control</span>
          </h1>
          <p className="text-[0.65rem] text-slate-500 font-normal">Monitor and adjust warehouse stock levels</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowLogsModal(true)}
            className="flex items-center gap-2 bg-slate-100 text-slate-600 px-4 py-2 rounded-xl hover:bg-slate-200 transition-all duration-200 text-sm font-medium"
          >
            <History size={18} />
            <span>Activity Logs</span>
          </button>
          <button 
            onClick={() => setShowUpdateForm(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 hover:shadow-lg transition-all duration-200 text-sm font-medium"
          >
            <Edit size={18} />
            <span>Update Stock</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-all duration-300">
          <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center text-white text-lg shadow-lg shadow-blue-100">
            <Package size={20} />
          </div>
          <div>
            <p className="text-[0.6rem] font-medium text-slate-400 uppercase tracking-widest">Sku Count</p>
            <h3 className="text-xl font-medium text-slate-900 mt-0.5">{totalProducts}</h3>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-all duration-300">
          <div className="w-12 h-12 bg-yellow-500 rounded-xl flex items-center justify-center text-white text-lg shadow-lg shadow-yellow-100">
            <AlertTriangle size={20} />
          </div>
          <div>
            <p className="text-[0.6rem] font-medium text-slate-400 uppercase tracking-widest">Low Stock</p>
            <h3 className="text-xl font-medium text-yellow-600 mt-0.5">{lowStockItems}</h3>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-all duration-300">
          <div className="w-12 h-12 bg-red-500 rounded-xl flex items-center justify-center text-white text-lg shadow-lg shadow-red-100">
            <TrendingDown size={20} />
          </div>
          <div>
            <p className="text-[0.6rem] font-medium text-slate-400 uppercase tracking-widest">Out of Stock</p>
            <h3 className="text-xl font-medium text-red-600 mt-0.5">{outOfStockItems}</h3>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-all duration-300">
          <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center text-white text-lg shadow-lg shadow-green-100">
            <BarChart3 size={20} />
          </div>
          <div>
            <p className="text-[0.6rem] font-medium text-slate-400 uppercase tracking-widest">Asset Value</p>
            <h3 className="text-xl font-medium text-green-600 mt-0.5">₹{totalValue.toLocaleString()}</h3>
          </div>
        </div>
      </div>

      {/* Recent Activity Card */}
      <div className="bg-white rounded-[1.5rem] shadow-sm border border-slate-100 mb-10 overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex items-center justify-between">
          <h3 className="text-lg font-medium text-slate-900 flex items-center gap-2">
            <Clock size={20} className="text-slate-400" />
            Stock Ledger Highlights
          </h3>
        </div>
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {inventoryLogs.slice(0, 3).map((log) => (
            <div key={log.id} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${log.change > 0 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                  {log.change > 0 ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900 leading-tight">{log.product_name}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5 tracking-tight">{log.reason}</p>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-sm font-medium ${log.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {log.change > 0 ? '+' : ''}{log.change}
                </p>
                <p className="text-[10px] text-slate-400 font-medium uppercase mt-0.5">
                  {new Date(log.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 mb-10 flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search by SKU name or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
          />
        </div>
        <div className="flex items-center gap-3">
          <Filter size={18} className="text-slate-400" />
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-medium text-slate-700"
          >
            <option value="all">Full Inventory</option>
            <option value="in-stock">In-Stock Only</option>
            <option value="low-stock">Limited Supply</option>
            <option value="out-of-stock">Depleted Items</option>
          </select>
        </div>
      </div>

      {/* Inventory Table Card */}
      <div className="bg-white rounded-[1.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-8 border-b border-slate-50">
          <h2 className="text-xl font-medium text-slate-900">Live Inventory Metrics</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-slate-400 text-[11px] font-medium uppercase tracking-[0.1em] border-b border-slate-50">
                <th className="px-8 py-4 font-medium">Sku Information</th>
                <th className="px-6 py-4 font-medium">Categorization</th>
                <th className="px-6 py-4 font-medium">On-Hand Stock</th>
                <th className="px-6 py-4 font-medium">Market Status</th>
                <th className="px-6 py-4 font-medium">Unit Valuation</th>
                <th className="px-8 py-4 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-50">
              {filteredProducts.map((product) => {
                const stockStatus = getStockStatus(product);
                return (
                  <tr key={product.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-4">
                      <div className="flex items-center">
                        <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center mr-4 text-blue-600 shadow-sm">
                          <Package size={18} />
                        </div>
                        <div>
                          <div className="font-medium text-slate-900 leading-tight">{product.name}</div>
                          <div className="text-[11px] text-slate-400 mt-0.5 tracking-tight">ID: #{product.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {product.category}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-medium text-slate-900">{product.stock} units</span>
                        <span className="text-[11px] text-slate-400">Min: {product.low_stock_threshold}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                        stockStatus.status === 'in-stock' ? 'bg-green-50 text-green-600' :
                        stockStatus.status === 'low-stock' ? 'bg-orange-50 text-orange-600' :
                        'bg-red-50 text-red-600'
                      }`}>
                        {stockStatus.status.replace('-', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900">
                      ₹{product.price.toFixed(2)}
                    </td>
                    <td className="px-8 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => {
                            setUpdateData({...updateData, product_id: product.id.toString()});
                            setShowUpdateForm(true);
                          }}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          title="Modify Ledger"
                        >
                          <Edit size={16} />
                        </button>
                        <button 
                          onClick={() => {
                            setSelectedProduct(product);
                          }}
                          className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
                          title="Full History"
                        >
                          <History size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {showUpdateForm && <UpdateStockModal />}
      {showLogsModal && <InventoryLogsModal />}
    </div>
  );
};

export default Inventory;