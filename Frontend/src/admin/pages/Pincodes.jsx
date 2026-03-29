import { API_BASE_URL } from "../../config";
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Pincode = () => {
  const [pincodes, setPincodes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    state: '',
    district: '',
    city: '',
    page: 1,
    limit: 10
  });
  const [totalPages, setTotalPages] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [filterOptions, setFilterOptions] = useState({
    states: [],
    districts: [],
    cities: []
  });

  const [newPincode, setNewPincode] = useState({
    pincode: '',
    state: '',
    district: '',
    city: '',
    delivery_available: true,
    estimated_days: 3
  });

  const [bulkData, setBulkData] = useState('');

  // Fetch pincodes
  const fetchPincodes = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("adminToken");
      const response = await axios.get(`${API_BASE_URL}/api/pincode/admin/pincodes`, {
        params: filters,
        headers: { Authorization: `Bearer ${token}` }
      });
      setPincodes(response.data.pincodes || []);
      setTotalPages(response.data.totalPages || 1);
    } catch (error) {
      console.error('Error fetching pincodes:', error);
      setPincodes([]);
    }
    setLoading(false);
  };

  // Fetch filter options
  const fetchFilterOptions = async () => {
    try {
      const token = localStorage.getItem("adminToken");
      const response = await axios.get(`${API_BASE_URL}/api/pincode/admin/pincodes/filters`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFilterOptions(response.data.filters || {
        states: [],
        districts: [],
        cities: []
      });
    } catch (error) {
      console.error('Error fetching filters:', error);
    }
  };

  useEffect(() => {
    fetchPincodes();
    fetchFilterOptions();
  }, [filters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const handleAddPincode = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/api/pincode/add/pincodes`, newPincode);
      setShowAddModal(false);
      setNewPincode({
        pincode: '',
        state: '',
        district: '',
        city: '',
        delivery_available: true,
        estimated_days: 3
      });
      fetchPincodes();
      alert('Pincode added successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to add pincode');
    }
  };

  const handleBulkUpload = async (e) => {
    e.preventDefault();
    try {
      const pincodesArray = bulkData.split('\n')
        .filter(line => line.trim())
        .map(line => {
          const [pincode, state, district, city, delivery_available, estimated_days] = line.split(',');
          return {
            pincode: pincode?.trim() || '',
            state: state?.trim() || '',
            district: district?.trim() || '',
            city: city?.trim() || '',
            delivery_available: delivery_available ? delivery_available.trim() === 'true' : true,
            estimated_days: estimated_days ? parseInt(estimated_days.trim()) : 3
          };
        });

      await axios.post(`${API_BASE_URL}/api/pincode/admin/pincodes/bulk-upload`, { pincodes: pincodesArray });
      setShowBulkModal(false);
      setBulkData('');
      fetchPincodes();
      alert('Pincodes uploaded successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to upload pincodes');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this pincode?')) return;
    
    try {
      await axios.delete(`${API_BASE_URL}/api/pincode/admin/pincodes/${id}`);
      fetchPincodes();
      alert('Pincode deleted successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete pincode');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-800">Pincode Management</h1>
          <div className="flex gap-3">
            <button 
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              onClick={() => setShowAddModal(true)}
            >
              Add Single Pincode
            </button>
            <button 
              className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              onClick={() => setShowBulkModal(true)}
            >
              Bulk Upload
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <input
                type="text"
                placeholder="Search pincode, state, district, city..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">State</label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={filters.state}
                onChange={(e) => handleFilterChange('state', e.target.value)}
              >
                <option value="">All States</option>
                {filterOptions.states && filterOptions.states.map(state => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">District</label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={filters.district}
                onChange={(e) => handleFilterChange('district', e.target.value)}
              >
                <option value="">All Districts</option>
                {filterOptions.districts && filterOptions.districts.map(district => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={filters.city}
                onChange={(e) => handleFilterChange('city', e.target.value)}
              >
                <option value="">All Cities</option>
                {filterOptions.cities && filterOptions.cities.map(city => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Pincodes Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <div className="text-gray-600">Loading pincodes...</div>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pincode</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">State</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">District</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">City</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Delivery</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Est. Days</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {pincodes && pincodes.length > 0 ? (
                      pincodes.map(pincode => (
                        <tr key={pincode.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {pincode.pincode || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {pincode.state || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {pincode.district || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {pincode.city || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              pincode.delivery_available 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {pincode.delivery_available ? 'Available' : 'Not Available'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {pincode.estimated_days || 0} days
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {pincode.created_at ? new Date(pincode.created_at).toLocaleDateString() : 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex gap-2">
                              <button 
                                className="text-yellow-600 hover:text-yellow-900"
                                onClick={() => {/* Add edit functionality */}}
                              >
                                Edit
                              </button>
                              <button 
                                className="text-red-600 hover:text-red-900"
                                onClick={() => handleDelete(pincode.id)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="8" className="px-6 py-4 text-center text-sm text-gray-500">
                          No pincodes found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {pincodes && pincodes.length > 0 && (
                <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
                  <button
                    disabled={filters.page === 1}
                    onClick={() => handleFilterChange('page', filters.page - 1)}
                    className={`px-4 py-2 text-sm font-medium rounded-md ${
                      filters.page === 1
                        ? 'text-gray-400 cursor-not-allowed'
                        : 'text-gray-700 hover:text-gray-900 border border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    Previous
                  </button>
                  
                  <span className="text-sm text-gray-700">
                    Page {filters.page} of {totalPages}
                  </span>
                  
                  <button
                    disabled={filters.page === totalPages}
                    onClick={() => handleFilterChange('page', filters.page + 1)}
                    className={`px-4 py-2 text-sm font-medium rounded-md ${
                      filters.page === totalPages
                        ? 'text-gray-400 cursor-not-allowed'
                        : 'text-gray-700 hover:text-gray-900 border border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Add Pincode Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-800">Add New Pincode</h2>
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>
              
              <form onSubmit={handleAddPincode} className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Pincode *</label>
                    <input
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={newPincode.pincode}
                      onChange={(e) => setNewPincode(prev => ({...prev, pincode: e.target.value}))}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">State *</label>
                    <input
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={newPincode.state}
                      onChange={(e) => setNewPincode(prev => ({...prev, state: e.target.value}))}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">District *</label>
                    <input
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={newPincode.district}
                      onChange={(e) => setNewPincode(prev => ({...prev, district: e.target.value}))}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">City *</label>
                    <input
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={newPincode.city}
                      onChange={(e) => setNewPincode(prev => ({...prev, city: e.target.value}))}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Delivery Available</label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={newPincode.delivery_available}
                      onChange={(e) => setNewPincode(prev => ({...prev, delivery_available: e.target.value === 'true'}))}
                    >
                      <option value="true">Yes</option>
                      <option value="false">No</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Estimated Days</label>
                    <input
                      type="number"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={newPincode.estimated_days}
                      onChange={(e) => setNewPincode(prev => ({...prev, estimated_days: parseInt(e.target.value) || 3}))}
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                  <button 
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
                  >
                    Add Pincode
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Bulk Upload Modal */}
        {showBulkModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-800">Bulk Upload Pincodes</h2>
                <button 
                  onClick={() => setShowBulkModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>
              
              <div className="bg-blue-50 border-l-4 border-blue-400 p-4 m-6">
                <h4 className="font-medium text-blue-800 mb-2">Format:</h4>
                <p className="text-blue-700 text-sm mb-2">pincode, state, district, city, delivery_available (true/false), estimated_days</p>
                <p className="font-medium text-blue-800 text-sm mb-2">Example:</p>
                <pre className="bg-blue-100 p-3 rounded text-sm text-blue-800 overflow-x-auto">
{`500001, Telangana, Hyderabad, Hyderabad, true, 3
500002, Telangana, Hyderabad, Secunderabad, true, 4
500003, Telangana, Hyderabad, Begumpet, false, 0`}
                </pre>
              </div>

              <form onSubmit={handleBulkUpload} className="p-6">
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Pincodes Data</label>
                  <textarea
                    rows="10"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                    value={bulkData}
                    onChange={(e) => setBulkData(e.target.value)}
                    placeholder="Enter pincodes data in the format shown above..."
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                  <button 
                    type="button"
                    onClick={() => setShowBulkModal(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
                  >
                    Upload Pincodes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Pincode;
