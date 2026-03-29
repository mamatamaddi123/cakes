import { API_BASE_URL } from "../../config";
import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, Percent, Globe, Calculator, TrendingUp } from 'lucide-react';

const Tax = () => {
  const [taxes, setTaxes] = useState([]);
  const [filteredTaxes, setFilteredTaxes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingTax, setEditingTax] = useState(null);
  const [formData, setFormData] = useState({
    tax_name: '',
    rate: ''
  });

  // Common tax types with icons
  const taxTypes = {
    'GST': '📊',
    'VAT': '🏛️',
    'Sales Tax': '🛒',
    'Income Tax': '💰',
    'Corporate Tax': '🏢',
    'Property Tax': '🏠',
    'Excise Tax': '🚬',
    'Customs Duty': '📦',
    'Service Tax': '🔧',
    'Entertainment Tax': '🎬'
  };

  // API base URL - adjust if needed
  const API_BASE =`${API_BASE_URL}`

  // Fetch all taxes
  const fetchTaxes = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/tax`);
      if (!response.ok) {
        throw new Error('Failed to fetch taxes');
      }
      const data = await response.json();
      setTaxes(data);
      setFilteredTaxes(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching taxes:', error);
      // Fallback to empty array if API fails
      setTaxes([]);
      setFilteredTaxes([]);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTaxes();
  }, []);

  // Filter taxes based on search term
  useEffect(() => {
    const filtered = taxes.filter(tax =>
      tax.tax_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredTaxes(filtered);
  }, [searchTerm, taxes]);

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
    if (!formData.tax_name || !formData.rate) {
      alert('Please fill in all required fields');
      return;
    }

    // Validate rate
    const rate = parseFloat(formData.rate);
    if (isNaN(rate) || rate < 0 || rate > 100) {
      alert('Please enter a valid tax rate between 0 and 100');
      return;
    }

    try {
      const url = editingTax 
        ? `${API_BASE}/api/tax/${editingTax.id}` 
        : `${API_BASE}/api/tax`;
      
      const method = editingTax ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tax_name: formData.tax_name,
          rate: formData.rate
        }),
      });

      if (response.ok) {
        await fetchTaxes();
        resetForm();
        setShowModal(false);
      } else {
        const errorText = await response.text();
        try {
          const errorData = JSON.parse(errorText);
          alert(`Error: ${errorData.error || 'Failed to save tax record'}`);
        } catch {
          alert(`Error: ${errorText || 'Failed to save tax record'}`);
        }
      }
    } catch (error) {
      console.error('Error saving tax record:', error);
      alert('Error saving tax record. Please try again.');
    }
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this tax record?')) {
      try {
        const response = await fetch(`${API_BASE}/api/tax/${id}`, {
          method: 'DELETE',
        });
        
        if (response.ok) {
          await fetchTaxes();
        } else {
          const errorText = await response.text();
          try {
            const errorData = JSON.parse(errorText);
            alert(`Error: ${errorData.error || 'Failed to delete tax record'}`);
          } catch {
            alert(`Error: ${errorText || 'Failed to delete tax record'}`);
          }
        }
      } catch (error) {
        console.error('Error deleting tax record:', error);
        alert('Error deleting tax record. Please try again.');
      }
    }
  };

  // Handle edit
  const handleEdit = (tax) => {
    setEditingTax(tax);
    setFormData({
      tax_name: tax.tax_name || '',
      rate: tax.rate?.toString() || ''
    });
    setShowModal(true);
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      tax_name: '',
      rate: ''
    });
    setEditingTax(null);
  };

  // Get tax icon
  const getTaxIcon = (taxName) => {
    return taxTypes[taxName] || '📑';
  };

  // Get tax rate color based on value
  const getTaxRateColor = (rate) => {
    const numRate = parseFloat(rate);
    if (numRate === 0) return 'text-green-600 bg-green-50';
    if (numRate < 5) return 'text-blue-600 bg-blue-50';
    if (numRate < 10) return 'text-yellow-600 bg-yellow-50';
    if (numRate < 20) return 'text-orange-600 bg-orange-50';
    return 'text-red-600 bg-red-50';
  };

  // Calculate statistics
  const getStats = () => {
    if (taxes.length === 0) return { avg: 0, highest: 0, lowest: 0, noTax: 0 };
    
    const rates = taxes.map(tax => parseFloat(tax.rate));
    const avg = rates.reduce((sum, rate) => sum + rate, 0) / rates.length;
    const highest = Math.max(...rates);
    const lowest = Math.min(...rates);
    const noTax = taxes.filter(tax => parseFloat(tax.rate) === 0).length;
    
    return { avg, highest, lowest, noTax };
  };

  const stats = getStats();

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
        {/* Header & Search */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-medium text-slate-900 tracking-tight">
              Tax <span className="text-slate-400">Jurisdictions</span>
            </h1>
            <p className="text-[0.65rem] text-slate-500 font-normal mt-1">Configure and audit global taxation parameters</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Filter taxes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm w-64 shadow-sm"
              />
            </div>
            <button
              onClick={() => {
                resetForm();
                setShowModal(true);
              }}
              className="bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 hover:shadow-lg transition-all duration-200 flex items-center space-x-2 text-sm font-medium shadow-sm shadow-blue-100"
            >
              <Plus size={18} />
              <span className="hidden sm:inline">Add Tax</span>
            </button>
          </div>
        </div>

        {/* Tax Rules Table */}
        <div className="bg-white rounded-[1.5rem] shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-50">
             <h2 className="text-xl font-medium text-slate-900">Tax Jurisdiction Rules</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-slate-400 text-[11px] font-medium uppercase tracking-[0.1em] border-b border-slate-50">
                   <th className="px-8 py-4 font-medium">Jurisdiction Name</th>
                   <th className="px-6 py-4 font-medium">Effective Rate</th>
                   <th className="px-8 py-4 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-slate-50">
                 {filteredTaxes.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="px-8 py-12 text-center text-slate-400">
                        <div className="flex flex-col items-center justify-center">
                          <Globe className="w-12 h-12 text-slate-200 mb-2" />
                          <p>No tax rules found</p>
                          <button 
                            onClick={() => { resetForm(); setShowModal(true); }} 
                            className="mt-4 text-blue-600 hover:text-blue-700 text-xs font-bold uppercase tracking-wider"
                          >
                            Configure First Rule
                          </button>
                        </div>
                      </td>
                    </tr>
                 ) : (
                    filteredTaxes.map((tax) => (
                      <tr key={tax.id} className="hover:bg-slate-50/50 transition-colors">
                         <td className="px-8 py-4">
                           <div className="flex items-center gap-3">
                             <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center text-base">
                               {getTaxIcon(tax.tax_name)}
                             </div>
                             <span className="font-medium text-slate-900">{tax.tax_name}</span>
                           </div>
                         </td>
                         <td className="px-6 py-4">
                            <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                               parseFloat(tax.rate) === 0 ? 'bg-green-50 text-green-600' : 'bg-slate-100 text-slate-700'
                            }`}>
                              {parseFloat(tax.rate)}%
                            </span>
                         </td>
                         <td className="px-8 py-4 text-right">
                            <div className="flex justify-end gap-2">
                               <button 
                                 onClick={() => handleEdit(tax)} 
                                 className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" 
                                 title="Edit"
                               >
                                  <Edit2 size={16} />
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

        {/* Modal - Modernized */}
        {showModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-[2rem] shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="p-10">
                <h2 className="text-2xl font-medium text-slate-900 mb-2">
                  {editingTax ? 'Refine Tax Rule' : 'Establish Tax Rule'}
                </h2>
                <p className="text-slate-500 text-sm mb-8 leading-relaxed">Ensure administrative accuracy for legal compliance across regions.</p>

                <div className="space-y-6">
                  <div>
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-2 px-1">
                      Legal Denomination
                    </label>
                    <input
                      type="text"
                      name="tax_name"
                      value={formData.tax_name}
                      onChange={handleInputChange}
                      placeholder="e.g. Integrated GST"
                      className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-slate-900 placeholder:text-slate-300"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-2 px-1">
                      Percentage Rate (%)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        name="rate"
                        value={formData.rate}
                        onChange={handleInputChange}
                        placeholder="0.00"
                        step="0.01"
                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-slate-900"
                      />
                      <Percent className="absolute right-5 top-1/2 transform -translate-y-1/2 text-slate-300" size={18} />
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
                      {editingTax ? 'Apply Changes' : 'Initialize Profile'}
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

export default Tax;
