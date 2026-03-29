import React, { useState, useEffect } from 'react';
import { Plus, Eye, Edit, Trash2, Search, Filter, Users, MapPin, Mail, Phone, Calendar } from 'lucide-react';
import { API_BASE_URL } from "../../config";

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [cityFilter, setCityFilter] = useState('all');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showCustomerDetails, setShowCustomerDetails] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    country: '',
    zip_code: ''
  });

  // Updated API configuration
  const API_URL = `${API_BASE_URL}/api/admin/customers/customers`; 

  // Helper function to handle API responses
  const handleApiResponse = async (response) => {
    const contentType = response.headers.get('content-type');
    
    if (!response.ok) {
      try {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      } catch (e) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    }

    if (contentType && contentType.includes('application/json')) {
      return await response.json();
    } else {
      throw new Error('Server returned non-JSON response');
    }
  };

  // Fetch customers
  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await handleApiResponse(response);
      setCustomers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching customers:', error);
      alert(`Failed to load customers: ${error.message}`);
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      country: '',
      zip_code: ''
    });
  };

  const handleCreateCustomer = async () => {
    try {
      console.log('Creating customer with data:', formData);
      
      const response = await fetch(`${API_URL}/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          // Map your form data to match what the backend expects
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          country: formData.country,
          zip_code: formData.zip_code,
          // Add any other required fields your backend needs
        }),
      });

      const newCustomer = await handleApiResponse(response);
      console.log('Created customer:', newCustomer);
      
      setCustomers(prev => [...prev, newCustomer]);
      setShowCreateForm(false);
      resetForm();
      alert('Customer created successfully!');
    } catch (error) {
      console.error('Error creating customer:', error);
      alert(`Failed to create customer: ${error.message}`);
    }
  };

  const handleUpdateCustomer = async () => {
    try {
      console.log('Updating customer:', selectedCustomer.id, 'with data:', formData);
      
      const response = await fetch(`${API_URL}/update/${selectedCustomer.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          country: formData.country,
          zip_code: formData.zip_code,
        }),
      });

      const updatedCustomer = await handleApiResponse(response);
      console.log('Updated customer:', updatedCustomer);
      
      setCustomers(prev => 
        prev.map(c => c.id === selectedCustomer.id ? updatedCustomer : c)
      );
      setShowEditForm(false);
      resetForm();
      setSelectedCustomer(null);
      alert('Customer updated successfully!');
    } catch (error) {
      console.error('Error updating customer:', error);
      alert(`Failed to update customer: ${error.message}`);
    }
  };

  const handleDeleteCustomer = async (customerId) => {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      try {
        console.log('Deleting customer:', customerId);
        
        const response = await fetch(`${API_URL}/delete/${customerId}`, {
          method: 'DELETE',
          credentials: 'include',
        });

        await handleApiResponse(response);
        
        setCustomers(customers.filter(c => c.id !== customerId));
        alert('Customer deleted successfully!');
      } catch (error) {
        console.error('Error deleting customer:', error);
        alert(`Failed to delete customer: ${error.message}`);
      }
    }
  };

  const openEditForm = (customer) => {
    setFormData({
      name: customer.name || '',
      email: customer.email || '',
      password: '',
      phone: customer.phone || '',
      address: customer.address || '',
      city: customer.city || '',
      state: customer.state || '',
      country: customer.country || '',
      zip_code: customer.zip_code || ''
    });
    setSelectedCustomer(customer);
    setShowEditForm(true);
  };

  const checkPincode = async (zipCode) => {
    try {
      const response = await fetch(`${API_URL}/check`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ pincode: zipCode }),
      });

      const result = await handleApiResponse(response);
      return result;
    } catch (error) {
      console.error('Error checking pincode:', error);
      return null;
    }
  };

  // Debug function to test API endpoints
  const testApiConnection = async () => {
    try {
      console.log('Testing API connection...');
      const response = await fetch(API_URL + '/1', {
        credentials: 'include',
      });
      const text = await response.text();
      console.log('Raw API response:', text);
    } catch (error) {
      console.error('API connection test failed:', error);
    }
  };

  // Call this to debug
  useEffect(() => {
    testApiConnection();
  }, []);

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = customer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         customer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         customer.phone?.includes(searchTerm);
    const matchesCity = cityFilter === 'all' || customer.city === cityFilter;
    return matchesSearch && matchesCity;
  });

  const uniqueCities = [...new Set(customers.map(c => c.city).filter(Boolean))];

  const CustomerForm = ({ isEdit = false }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-semibold mb-4">
          {isEdit ? 'Edit Customer' : 'Create New Customer'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter full name"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter email address"
              required
            />
          </div>
          {!isEdit && (
            <div>
              <label className="block text-sm font-medium mb-1">Password *</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter password"
                required
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium mb-1">Phone</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter phone number"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1">Address</label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter street address"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">City</label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleInputChange}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter city"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">State</label>
            <input
              type="text"
              name="state"
              value={formData.state}
              onChange={handleInputChange}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter state"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Country</label>
            <input
              type="text"
              name="country"
              value={formData.country}
              onChange={handleInputChange}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter country"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">ZIP Code</label>
            <input
              type="text"
              name="zip_code"
              value={formData.zip_code}
              onChange={handleInputChange}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter ZIP code"
            />
          </div>
        </div>
        <div className="flex gap-2 pt-6">
          <button
            onClick={() => {
              isEdit ? setShowEditForm(false) : setShowCreateForm(false);
              resetForm();
            }}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={isEdit ? handleUpdateCustomer : handleCreateCustomer}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            {isEdit ? 'Update Customer' : 'Create Customer'}
          </button>
        </div>
      </div>
    </div>
  );

  const CustomerDetailsModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Customer Details</h3>
          <button 
            onClick={() => setShowCustomerDetails(false)}
            className="text-gray-500 hover:text-gray-700 text-xl"
          >
            ×
          </button>
        </div>
        
        {selectedCustomer && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                <Users className="text-blue-600" size={24} />
              </div>
              <div>
                <h4 className="text-xl font-semibold">{selectedCustomer.name}</h4>
                <p className="text-gray-600">Customer ID: #{selectedCustomer.id}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Mail className="text-gray-400" size={20} />
                  <div>
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="font-medium">{selectedCustomer.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="text-gray-400" size={20} />
                  <div>
                    <p className="text-sm text-gray-600">Phone</p>
                    <p className="font-medium">{selectedCustomer.phone || 'Not provided'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="text-gray-400" size={20} />
                  <div>
                    <p className="text-sm text-gray-600">Member Since</p>
                    <p className="font-medium">
                      {selectedCustomer.created_at 
                        ? new Date(selectedCustomer.created_at).toLocaleDateString()
                        : 'N/A'
                      }
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <MapPin className="text-gray-400 mt-1" size={20} />
                  <div>
                    <p className="text-sm text-gray-600">Address</p>
                    <div className="font-medium">
                      {selectedCustomer.address && <p>{selectedCustomer.address}</p>}
                      <p>
                        {selectedCustomer.city && `${selectedCustomer.city}, `}
                        {selectedCustomer.state} {selectedCustomer.zip_code}
                      </p>
                      {selectedCustomer.country && <p>{selectedCustomer.country}</p>}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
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
            Customer <span className="text-slate-400">Relations</span>
          </h1>
          <p className="text-[0.65rem] text-slate-500 font-normal">Manage and monitor customer engagement</p>
        </div>
        <button 
          onClick={() => setShowCreateForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 hover:shadow-lg transition-all duration-200 flex items-center space-x-2 text-sm font-medium"
        >
          <Plus size={18} />
          <span>Add Customer</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-all duration-300">
          <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center text-white text-lg shadow-lg shadow-blue-100">
            <Users size={20} />
          </div>
          <div>
            <p className="text-[0.6rem] font-medium text-slate-400 uppercase tracking-widest">Total Clients</p>
            <h3 className="text-xl font-medium text-slate-900 mt-0.5">{customers.length}</h3>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-all duration-300">
          <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center text-white text-lg shadow-lg shadow-green-100">
            <MapPin size={20} />
          </div>
          <div>
            <p className="text-[0.6rem] font-medium text-slate-400 uppercase tracking-widest">Geo-diversity</p>
            <h3 className="text-xl font-medium text-green-600 mt-0.5">{uniqueCities.length} Cit.</h3>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-all duration-300">
          <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center text-white text-lg shadow-lg shadow-purple-100">
            <Mail size={20} />
          </div>
          <div>
            <p className="text-[0.6rem] font-medium text-slate-400 uppercase tracking-widest">Verified</p>
            <h3 className="text-xl font-medium text-purple-600 mt-0.5">{customers.length}</h3>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-all duration-300">
          <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center text-white text-lg shadow-lg shadow-orange-100">
            <Calendar size={20} />
          </div>
          <div>
            <p className="text-[0.6rem] font-medium text-slate-400 uppercase tracking-widest">New Admits</p>
            <h3 className="text-xl font-medium text-orange-600 mt-0.5">{customers.filter(c => new Date(c.created_at).getMonth() === new Date().getMonth()).length}</h3>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 mb-10 flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search by name, email or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
          />
        </div>
        <div className="flex items-center gap-3">
          <Filter size={18} className="text-slate-400" />
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-medium text-slate-700"
          >
            <option value="all">Global Reach</option>
            {uniqueCities.map(city => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Customers Table Card */}
      <div className="bg-white rounded-[1.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-8 border-b border-slate-50">
          <h2 className="text-xl font-medium text-slate-900">Registered Accounts</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-slate-400 text-[11px] font-medium uppercase tracking-[0.1em] border-b border-slate-50">
                <th className="px-8 py-4 font-medium">Customer Profile</th>
                <th className="px-6 py-4 font-medium">Contact Details</th>
                <th className="px-6 py-4 font-medium">Geographical Base</th>
                <th className="px-6 py-4 font-medium">Registration Date</th>
                <th className="px-8 py-4 text-right font-medium">Management</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-50">
              {filteredCustomers.map((customer) => (
                <tr key={customer.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-8 py-4">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center mr-4 text-blue-600 shadow-sm">
                        <Users size={18} />
                      </div>
                      <div>
                        <div className="font-medium text-slate-900">{customer.name}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">UID: #{customer.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-slate-900 font-normal">{customer.email}</span>
                      <span className="text-[11px] text-slate-400 mt-0.5">{customer.phone || 'N/A'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-slate-900 font-normal">{customer.city}, {customer.state}</span>
                      <span className="text-[11px] text-slate-400 mt-0.5">{customer.country}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    {new Date(customer.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-8 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => {
                          setSelectedCustomer(customer);
                          setShowCustomerDetails(true);
                        }}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                        title="View Details"
                      >
                        <Eye size={16} />
                      </button>
                      <button 
                        onClick={() => openEditForm(customer)}
                        className="p-2 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all"
                        title="Edit Info"
                      >
                        <Edit size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {showCreateForm && <CustomerForm />}
      {showEditForm && <CustomerForm isEdit={true} />}
      {showCustomerDetails && <CustomerDetailsModal />}
    </div>
  );
};

export default Customers;