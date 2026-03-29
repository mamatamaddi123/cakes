import React, { useState, useEffect } from 'react';
import { brandAPI } from '../Services/brandAPI';
import { Plus, Minus, Edit3, Calendar, Package, BarChart3, Check, AlertTriangle } from 'lucide-react';

const Brands = () => {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const [formData, setFormData] = useState({ brand_name: '' });
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchBrands();
  }, []);

  const fetchBrands = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await brandAPI.getBrandsWithStats();
      if (response.success) {
        setBrands(response.data);
      }
    } catch (err) {
      setError(err.error || 'Failed to fetch brands');
      console.error('Fetch brands error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setSuccessMessage('');

      if (editingBrand) {
        await brandAPI.updateBrand(editingBrand.brand_id, formData);
        setSuccessMessage('Brand updated successfully!');
      } else {
        await brandAPI.createBrand(formData);
        setSuccessMessage('Brand created successfully!');
      }
      
      setShowModal(false);
      setFormData({ brand_name: '' });
      setEditingBrand(null);
      fetchBrands();
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.error || 'Operation failed');
    }
  };

  const handleEdit = (brand) => {
    setEditingBrand(brand);
    setFormData({ brand_name: brand.brand_name });
    setShowModal(true);
    setError('');
    setSuccessMessage('');
  };

 const handleStatusToggle = async (brandId, brandName, currentStatus) => {
  const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
  const action = newStatus === 'active' ? 'activate' : 'deactivate';
  
  if (window.confirm(`Are you sure you want to ${action} brand "${brandName}"?`)) {
    try {
      setError('');
      await brandAPI.updateBrandStatus(brandId, newStatus);
      setBrands(prev =>
        prev.map(b => b.brand_id === brandId ? { ...b, status: newStatus } : b)
      );
      setSuccessMessage(`Brand ${action}d successfully!`);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.error || `Failed to ${action} brand`);
    }
  }
};

  const resetForm = () => {
    setFormData({ brand_name: '' });
    setEditingBrand(null);
    setShowModal(false);
    setError('');
    setSuccessMessage('');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-8 bg-slate-50/50 min-h-screen">
      {/* Header */}
      <div className="mb-10 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-medium text-slate-900 tracking-tight">
            Brand <span className="text-slate-400">Directory</span>
          </h1>
          <p className="text-slate-500 mt-1 font-normal">Manage your collection of product manufacturers</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 hover:shadow-lg transition-all duration-200 flex items-center space-x-2 font-medium"
        >
          <Plus size={20} />
          <span>Add New Brand</span>
        </button>
      </div>

      {/* Success/Error Alerts */}
      {successMessage && (
        <div className="mb-6 bg-green-50 border border-green-100 text-green-600 px-6 py-4 rounded-2xl text-sm font-medium animate-in fade-in slide-in-from-top-4 duration-300">
          {successMessage}
        </div>
      )}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-100 text-red-600 px-6 py-4 rounded-2xl text-sm font-medium">
          {error}
        </div>
      )}

      {/* Stats Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        <div className="bg-white p-6 rounded-[1.5rem] shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-md transition-all duration-300">
          <div>
            <p className="text-[0.65rem] font-medium text-slate-400 uppercase tracking-[0.2em]">Total Brands</p>
            <h3 className="text-2xl font-medium text-slate-900 mt-0.5">{brands.length}</h3>
          </div>
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
             <BarChart3 size={20} />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-[1.5rem] shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-md transition-all duration-300">
          <div>
            <p className="text-[0.65rem] font-medium text-slate-400 uppercase tracking-[0.2em]">Catalog Depth</p>
            <h3 className="text-2xl font-medium text-slate-900 mt-0.5">{brands.reduce((total, brand) => total + brand.product_count, 0)} Units</h3>
          </div>
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
             <Package size={20} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-[1.5rem] shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-md transition-all duration-300">
          <div>
            <p className="text-[0.65rem] font-medium text-slate-400 uppercase tracking-[0.2em]">Live Brands</p>
            <h3 className="text-2xl font-medium text-green-600 mt-0.5">{brands.filter(brand => brand.status === 'active').length}</h3>
          </div>
          <div className="w-12 h-12 bg-green-50 text-green-600 rounded-xl flex items-center justify-center">
             <Check size={20} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-[1.5rem] shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-md transition-all duration-300">
          <div>
            <p className="text-[0.65rem] font-medium text-slate-400 uppercase tracking-[0.2em]">Suspended</p>
            <h3 className="text-2xl font-medium text-orange-600 mt-0.5">{brands.filter(brand => brand.status === 'inactive').length}</h3>
          </div>
          <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center">
             <AlertTriangle size={20} />
          </div>
        </div>
      </div>

      {/* Brands Table Card */}
      <div className="bg-white rounded-[1.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-50">
           <h2 className="text-xl font-medium text-slate-900">Registered Brands</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-slate-400 text-[11px] font-medium uppercase tracking-[0.1em] border-b border-slate-50">
                 <th className="px-8 py-4 font-medium">Brand Name</th>
                 <th className="px-6 py-4 font-medium">Products</th>
                 <th className="px-6 py-4 font-medium">Status</th>
                 <th className="px-8 py-4 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-50">
               {brands.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-8 py-12 text-center text-slate-400">
                      <div className="flex flex-col items-center justify-center">
                        <Package className="w-12 h-12 text-slate-200 mb-2" />
                        <p>No brands found</p>
                        <button
                          onClick={() => setShowModal(true)}
                          className="mt-4 text-blue-600 hover:text-blue-700 text-xs font-bold uppercase tracking-wider"
                        >
                          Create First Brand
                        </button>
                      </div>
                    </td>
                  </tr>
               ) : (
                  brands.map((brand) => (
                    <tr key={brand.brand_id} className="hover:bg-slate-50/50 transition-colors">
                       <td className="px-8 py-4 font-medium text-slate-900">{brand.brand_name}</td>
                       <td className="px-6 py-4 text-slate-500">
                         <div className="flex items-center gap-2">
                           <Package size={14} className="text-slate-400" />
                           <span>{brand.product_count} Units</span>
                         </div>
                       </td>
                       <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                             brand.status === 'active' ? 'bg-green-50 text-green-600' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {brand.status}
                          </span>
                       </td>
                       <td className="px-8 py-4 text-right">
                          <div className="flex justify-end gap-2">
                             <button 
                               onClick={() => handleEdit(brand)} 
                               className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" 
                               title="Edit"
                             >
                                <Edit3 size={16} />
                             </button>
                             <button 
                               onClick={() => handleStatusToggle(brand.brand_id, brand.brand_name, brand.status)} 
                               className={`p-2 rounded-lg transition-all ${
                                 brand.status === 'active' 
                                   ? 'text-orange-400 hover:text-orange-600 hover:bg-orange-50' 
                                   : 'text-green-400 hover:text-green-600 hover:bg-green-50'
                               }`} 
                               title={brand.status === 'active' ? "Deactivate" : "Activate"}
                             >
                                {brand.status === 'active' ? <Minus size={16} /> : <Plus size={16} />}
                             </button>
                          </div>
                       </td>
                    </tr>
                  ))
               )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">
              {editingBrand ? 'Edit Brand' : 'Add New Brand'}
            </h2>
            
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Brand Name *
                </label>
                <input
                  type="text"
                  value={formData.brand_name}
                  onChange={(e) => setFormData({ brand_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter brand name"
                  required
                  autoFocus
                />
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition duration-200"
                >
                  {editingBrand ? 'Update' : 'Create'} Brand
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Brands;
