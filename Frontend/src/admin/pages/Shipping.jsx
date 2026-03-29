import { API_BASE_URL } from "../../config";
import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, Truck, Clock, DollarSign, Package } from 'lucide-react';

const Shipping = () => {
  const [shippingMethods, setShippingMethods] = useState([]);
  const [filteredMethods, setFilteredMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingMethod, setEditingMethod] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    cost: '',
    estimated_time: ''
  });

  // Fetch all shipping methods
  const fetchShippingMethods = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/shipping-methods`);
      const data = await response.json();
      setShippingMethods(data);
      setFilteredMethods(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching shipping methods:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShippingMethods();
  }, []);

  // Filter methods based on search term
  useEffect(() => {
    const filtered = shippingMethods.filter(method =>
      method.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      method.estimated_time?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredMethods(filtered);
  }, [searchTerm, shippingMethods]);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle form submission
  const handleSubmit = async () => {
    // Basic validation
    if (!formData.name || !formData.cost || !formData.estimated_time) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      const url = editingMethod 
        ? `${API_BASE_URL}/api/shipping-methods/${editingMethod.id}` 
        : `${API_BASE_URL}/api/shipping-methods`;
      
      const method = editingMethod ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchShippingMethods();
        resetForm();
        setShowModal(false);
      } else {
        console.error('Error saving shipping method');
      }
    } catch (error) {
      console.error('Error saving shipping method:', error);
    }
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this shipping method?')) {
      try {
        const response = await fetch(`${API_BASE_URL}/api/shipping-methods/${id}`, {
          method: 'DELETE',
        });
        
        if (response.ok) {
          await fetchShippingMethods();
        } else {
          console.error('Error deleting shipping method');
        }
      } catch (error) {
        console.error('Error deleting shipping method:', error);
      }
    }
  };

  // Handle edit
  const handleEdit = (method) => {
    setEditingMethod(method);
    setFormData({
      name: method.name || '',
      cost: method.cost?.toString() || '',
      estimated_time: method.estimated_time || ''
    });
    setShowModal(true);
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: '',
      cost: '',
      estimated_time: ''
    });
    setEditingMethod(null);
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  // Get shipping icon based on name
  const getShippingIcon = (name) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('express') || lowerName.includes('fast') || lowerName.includes('rush')) {
      return <Clock className="h-5 w-5 text-orange-600" />;
    } else if (lowerName.includes('standard') || lowerName.includes('regular')) {
      return <Truck className="h-5 w-5 text-blue-600" />;
    } else if (lowerName.includes('overnight') || lowerName.includes('next day')) {
      return <Package className="h-5 w-5 text-red-600" />;
    }
    return <Truck className="h-5 w-5 text-gray-600" />;
  };

  // Get cost indicator color
  const getCostColor = (cost) => {
    if (cost === 0) return 'text-green-600';
    if (cost < 10) return 'text-blue-600';
    if (cost < 25) return 'text-orange-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-4 bg-slate-50/50 min-h-screen">
      <div className="max-w-full mx-auto">
        {/* Header */}
        <div className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-medium text-slate-900 tracking-tight">
              Logistics <span className="text-slate-400">Network</span>
            </h1>
            <p className="text-[0.65rem] text-slate-500 font-normal">Manage global freight and domestic delivery channels</p>
          </div>
          <button
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 hover:shadow-lg transition-all duration-200 flex items-center space-x-2 text-sm font-medium"
          >
            <Plus size={18} />
            <span>Add Route</span>
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-all duration-300">
            <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center text-white text-lg shadow-lg shadow-blue-100">
              <Truck size={20} />
            </div>
            <div>
              <p className="text-[0.6rem] font-medium text-slate-400 uppercase tracking-widest">Total Channels</p>
              <h3 className="text-xl font-medium text-slate-900 mt-0.5">{shippingMethods.length}</h3>
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-all duration-300">
            <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center text-white text-lg shadow-lg shadow-green-100">
              <DollarSign size={20} />
            </div>
            <div>
              <p className="text-[0.6rem] font-medium text-slate-400 uppercase tracking-widest">Zero-Cost Access</p>
              <h3 className="text-xl font-medium text-green-600 mt-0.5">
                {shippingMethods.filter(method => parseFloat(method.cost) === 0).length} Routes
              </h3>
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-all duration-300">
            <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center text-white text-lg shadow-lg shadow-orange-100">
              <Clock size={20} />
            </div>
            <div>
              <p className="text-[0.6rem] font-medium text-slate-400 uppercase tracking-widest">Priority Transit</p>
              <h3 className="text-xl font-medium text-orange-600 mt-0.5">
                {shippingMethods.filter(method => 
                  method.name.toLowerCase().includes('express') || 
                  method.name.toLowerCase().includes('fast') ||
                  method.estimated_time.toLowerCase().includes('1-2')
                ).length}
              </h3>
            </div>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 mb-10">
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Filter by method name or transit time..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
            />
          </div>
        </div>

        {/* Shipping Deck */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredMethods.map((method) => (
            <div key={method.id} className="bg-white rounded-[1.5rem] shadow-sm border border-slate-100 overflow-hidden hover:shadow-xl hover:translate-y-[-4px] transition-all duration-300 group">
              <div className="p-8">
                <div className="flex items-start justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center group-hover:bg-blue-50 group-hover:border-blue-100 transition-colors">
                      {getShippingIcon(method.name)}
                    </div>
                    <div>
                      <h3 className="font-medium text-slate-900 text-lg leading-tight">{method.name}</h3>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Operational Mode</p>
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => handleEdit(method)}
                      className="p-2 text-slate-300 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                    >
                      <Plus size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(method.id)}
                      className="p-2 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-slate-50/50 rounded-2xl p-6 border border-slate-100/50">
                    <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-100">
                      <div className="flex items-center gap-2 text-slate-400">
                        <DollarSign size={14} />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Base Rate</span>
                      </div>
                      <span className={`text-xl font-medium ${parseFloat(method.cost) === 0 ? 'text-green-600' : 'text-slate-900'}`}>
                        {parseFloat(method.cost) === 0 ? 'COMPLIMENTARY' : `₹${method.cost}`}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-slate-400">
                        <Clock size={14} />
                        <span className="text-[10px] font-bold uppercase tracking-widest">SLA Windows</span>
                      </div>
                      <span className="text-sm font-medium text-slate-700 bg-white px-3 py-1 rounded-lg border border-slate-100 shadow-sm">
                        {method.estimated_time}
                      </span>
                    </div>
                  </div>

                  {parseFloat(method.cost) === 0 && (
                    <div className="flex justify-center">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold bg-green-100 text-green-600 uppercase tracking-widest">
                        Promotional Asset
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredMethods.length === 0 && (
          <div className="text-center py-24 bg-white rounded-[2rem] border border-slate-100 shadow-sm mt-10">
            <Truck size={48} className="text-slate-200 mx-auto mb-6" />
            <h3 className="text-xl font-medium text-slate-900 mb-2">Network Idle</h3>
            <p className="text-slate-500 max-w-xs mx-auto">
              {searchTerm ? 'Scan failed. Adjust parameters.' : 'Establish delivery channels to begin order fulfillment.'}
            </p>
          </div>
        )}

        {/* Modal - Modernized */}
        {showModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-[2rem] shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="p-10">
                <h2 className="text-2xl font-medium text-slate-900 mb-2">
                  {editingMethod ? 'Optimize Route' : 'Map New Route'}
                </h2>
                <p className="text-slate-500 text-sm mb-8 leading-relaxed">Specify delivery parameters for carrier integration and customer transparency.</p>

                <div className="space-y-6">
                  <div>
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-2 px-1">
                      Service Designation
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="e.g. Express Air Cargo"
                      className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-slate-900 placeholder:text-slate-300"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-2 px-1">
                        Surcharge (₹)
                      </label>
                      <input
                        type="number"
                        name="cost"
                        value={formData.cost}
                        onChange={handleInputChange}
                        placeholder="0.00"
                        step="0.01"
                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-2 px-1">
                        ETA Bracket
                      </label>
                      <input
                        type="text"
                        name="estimated_time"
                        value={formData.estimated_time}
                        onChange={handleInputChange}
                        placeholder="e.g. 24-48 Hrs"
                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-slate-900"
                      />
                    </div>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="flex-1 px-6 py-4 border border-slate-200 text-slate-600 rounded-2xl hover:bg-slate-50 transition-all font-medium"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSubmit}
                      className="flex-1 px-6 py-4 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all font-medium"
                    >
                      {editingMethod ? 'Save Protocol' : 'Deploy Route'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Shipping;
