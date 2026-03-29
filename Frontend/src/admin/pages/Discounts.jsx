import { API_BASE_URL } from "../../config";
import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, Percent, DollarSign, Calendar, ShoppingCart, AlertCircle } from 'lucide-react';

const Discounts = () => {
  const [discounts, setDiscounts] = useState([]);
  const [filteredDiscounts, setFilteredDiscounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingDiscount, setEditingDiscount] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    type: 'percentage',
    value: '',
    min_purchase: '0',
    expires_at: ''
  });

  // API base URL
  const API_BASE = `${API_BASE_URL}/api/admindiscount`;

  // Fetch all discounts
// Fetch all discounts
const fetchDiscounts = async () => {
  try {
    setLoading(true);
    const response = await fetch(`${API_BASE}/discounts`);
    
    if (!response.ok) {
      throw new Error(`Server returned ${response.status}`);
    }
    
    const result = await response.json();
    
    // FIX: use result.data (the array)
    setDiscounts(result.data || []);
    setFilteredDiscounts(result.data || []);
    setError(null);
  } catch (error) {
    console.error('Error fetching discounts:', error);
    setError(`Failed to load discounts: ${error.message}`);
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    fetchDiscounts();
  }, []);

  // Filter discounts based on search term
  useEffect(() => {
    const filtered = discounts.filter(discount =>
      discount.code.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredDiscounts(filtered);
  }, [searchTerm, discounts]);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    
    try {
      // Prepare data for API - ensure proper number conversion
      const apiData = {
        ...formData,
        value: parseFloat(formData.value),
        min_purchase: parseFloat(formData.min_purchase) || 0
      };

      const url = editingDiscount 
        ? `${API_BASE}/discounts/${editingDiscount.id}` 
        : `${API_BASE}/discounts`;
      
      const method = editingDiscount ? 'PUT' : 'POST';
      
      console.log('Sending data:', apiData); // Debug log
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(apiData),
      });

      const responseData = await response.json();
      
      if (response.ok) {
        setSuccess(editingDiscount ? 'Discount updated successfully!' : 'Discount created successfully!');
        await fetchDiscounts();
        resetForm();
        setShowModal(false);
        
        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(null), 3000);
      } else {
        // Server returned an error (4xx, 5xx)
        const errorMsg = responseData.message || responseData.error || `Server returned ${response.status}`;
        setError(`Error: ${errorMsg}`);
        console.error('Server error response:', responseData);
      }
    } catch (error) {
      console.error('Error saving discount:', error);
      setError(`Network error: ${error.message}`);
    }
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this discount?')) {
      try {
        const response = await fetch(`${API_BASE}/discounts/${id}`, {
          method: 'DELETE',
        });
        
        if (response.ok) {
          setSuccess('Discount deleted successfully!');
          await fetchDiscounts();
          setTimeout(() => setSuccess(null), 3000);
        } else {
          const errorData = await response.json();
          setError(`Error deleting discount: ${errorData.message || response.status}`);
        }
      } catch (error) {
        console.error('Error deleting discount:', error);
        setError(`Network error: ${error.message}`);
      }
    }
  };

  // Handle edit
  const handleEdit = (discount) => {
    setEditingDiscount(discount);
    setFormData({
      code: discount.code,
      type: discount.type,
      value: discount.value.toString(),
      min_purchase: discount.min_purchase?.toString() || '0',
      expires_at: discount.expires_at ? new Date(discount.expires_at).toISOString().slice(0, 16) : ''
    });
    setShowModal(true);
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      code: '',
      type: 'percentage',
      value: '',
      min_purchase: '0',
      expires_at: ''
    });
    setEditingDiscount(null);
    setError(null);
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR"
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'No expiry';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Check if discount is expired
  const isExpired = (expiresAt) => {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 p-4">
      <div className="max-w-full">
        {/* Notifications */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
            <AlertCircle className="h-5 w-5 mr-2" />
            {error}
          </div>
        )}
        
        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            {success}
          </div>
        )}

       

        {/* Controls */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search discount codes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={() => {
                resetForm();
                setShowModal(true);
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add Discount
            </button>
          </div>
        </div>

       
      

        {/* Discounts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDiscounts.map((discount) => (
            <div key={discount.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    {discount.type === 'percentage' ? (
                      <Percent className="h-5 w-5 text-green-600" />
                    ) : (
                      <DollarSign className="h-5 w-5 text-blue-600" />
                    )}
                    <span className="font-mono text-lg font-semibold text-gray-900">
                      {discount.code}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(discount)}
                      className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(discount.id)}
                      className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Discount Value</span>
                    <span className="font-semibold text-gray-900">
                      {discount.type === 'percentage' 
                        ? `${discount.value}%` 
                        : formatCurrency(discount.value)
                      }
                    </span>
                  </div>

                  {discount.min_purchase > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 flex items-center gap-1">
                        <ShoppingCart className="h-3 w-3" />
                        Min Purchase
                      </span>
                      <span className="font-semibold text-gray-900">
                        {formatCurrency(discount.min_purchase)}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      Expires
                    </span>
                    <span className={`text-sm font-medium ${
                      isExpired(discount.expires_at) 
                        ? 'text-red-600' 
                        : discount.expires_at 
                          ? 'text-gray-900' 
                          : 'text-green-600'
                    }`}>
                      {formatDate(discount.expires_at)}
                    </span>
                  </div>
                </div>

                {isExpired(discount.expires_at) && (
                  <div className="mt-4 px-3 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full inline-block">
                    Expired
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {filteredDiscounts.length === 0 && !loading && (
          <div className="text-center py-12">
            <Percent className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No discounts found</h3>
            <p className="text-gray-600">
              {searchTerm ? 'Try adjusting your search terms' : 'Get started by creating your first discount'}
            </p>
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  {editingDiscount ? 'Edit Discount' : 'Create New Discount'}
                </h2>

                {error && (
                  <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center text-sm">
                    <AlertCircle className="h-4 w-4 mr-2" />
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Discount Code *
                      </label>
                      <input
                        type="text"
                        name="code"
                        value={formData.code}
                        onChange={handleInputChange}
                        placeholder="e.g., SAVE20"
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Discount Type *
                      </label>
                      <select
                        name="type"
                        value={formData.type}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="percentage">Percentage</option>
                        <option value="fixed">Fixed Amount</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Discount Value *
                      </label>
                      <input
                        type="number"
                        name="value"
                        value={formData.value}
                        onChange={handleInputChange}
                        placeholder={formData.type === 'percentage' ? '20' : '10.00'}
                        step={formData.type === 'percentage' ? '1' : '0.01'}
                        min="0"
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Minimum Purchase Amount
                      </label>
                      <input
                        type="number"
                        name="min_purchase"
                        value={formData.min_purchase}
                        onChange={handleInputChange}
                        placeholder="0.00"
                        step="0.01"
                        min="0"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Expiry Date (Optional)
                      </label>
                      <input
                        type="datetime-local"
                        name="expires_at"
                        value={formData.expires_at}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setShowModal(false);
                          resetForm();
                        }}
                        className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        {editingDiscount ? 'Update' : 'Create'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Discounts;
