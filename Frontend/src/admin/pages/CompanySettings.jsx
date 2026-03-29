import { API_BASE_URL } from "../../config";
import React, { useState, useEffect } from 'react';
import { FaSave, FaBuilding, FaMapMarkerAlt, FaFileInvoice, FaEnvelope, FaPhone, FaImage } from 'react-icons/fa';
import { toast } from 'react-toastify';
import axios from 'axios';

const CompanySettings = () => {
  const [settings, setSettings] = useState({
    company_name: '',
    address: '',
    gst_no: '',
    email: '',
    phone: '',
    logo_url: ''
  });
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/admin/settings`);
      if (response.data.success) {
        setSettings(response.data.settings);
        if (response.data.settings.logo_url) {
            const url = response.data.settings.logo_url;
            setLogoPreview(`${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`);
        }
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
      toast.error('Failed to load settings');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    formData.append('company_name', settings.company_name);
    formData.append('address', settings.address);
    formData.append('gst_no', settings.gst_no);
    formData.append('email', settings.email);
    formData.append('phone', settings.phone);
    if (logoFile) {
      formData.append('logo', logoFile);
    }
    // Pass existing logo url if no new file
    if (!logoFile && settings.logo_url) {
        formData.append('existing_logo', settings.logo_url);
    }

    try {
      const response = await axios.put(`${API_BASE_URL}/api/admin/settings`, formData);

      if (response.data.success) {
        toast.success('Settings updated successfully');
        setSettings(response.data.settings);
         if (response.data.settings.logo_url) {
            const url = response.data.settings.logo_url;
            setLogoPreview(`${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`);
        }
      }
    } catch (error) {
      console.error('Error updating settings:', error);
      toast.error('Failed to update settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-slate-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">Company Settings</h1>
          <p className="text-slate-500 text-sm mt-1">Manage your company details, modify address and branding</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-8 space-y-8">
            {/* Branding Section */}
            <div>
              <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <FaImage className="text-blue-500" /> Branding
              </h2>
              <div className="flex flex-col md:flex-row gap-8 items-start">
                <div className="w-32 h-32 bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl flex items-center justify-center overflow-hidden relative group">
                  {logoPreview ? (
                    <img src={logoPreview} alt="Logo Preview" className="w-full h-full object-contain" />
                  ) : (
                    <span className="text-slate-400 text-xs text-center px-2">No Logo Uploaded</span>
                  )}
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                     <label htmlFor="logo-upload" className="cursor-pointer text-white text-xs font-bold uppercase tracking-wider">Change</label>
                  </div>
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-slate-700 mb-2">Company Logo</label>
                  <input 
                    type="file" 
                    id="logo-upload"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-slate-500
                      file:mr-4 file:py-2 file:px-4
                      file:rounded-full file:border-0
                      file:text-sm file:font-semibold
                      file:bg-blue-50 file:text-blue-700
                      hover:file:bg-blue-100
                    "
                  />
                  <p className="text-xs text-slate-400 mt-2">Recommended size: 200x200px. Max file size: 2MB. Supported formats: PNG, JPG.</p>
                </div>
              </div>
            </div>

            <hr className="border-slate-100" />

            {/* General Info Section */}
            <div>
              <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <FaBuilding className="text-blue-500" /> General Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Company Name</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><FaBuilding /></span>
                    <input
                      type="text"
                      name="company_name"
                      value={settings.company_name}
                      onChange={handleInputChange}
                      className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-medium text-slate-800"
                      placeholder="Enter company name"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">GST Number</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><FaFileInvoice /></span>
                    <input
                      type="text"
                      name="gst_no"
                      value={settings.gst_no}
                      onChange={handleInputChange}
                      className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-medium text-slate-800"
                      placeholder="e.g. 27ABCDE1234F1Z5"
                    />
                  </div>
                </div>
              </div>
            </div>

            <hr className="border-slate-100" />

            {/* Contact Info Section */}
            <div>
              <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <FaEnvelope className="text-blue-500" /> Contact Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><FaEnvelope /></span>
                    <input
                      type="email"
                      name="email"
                      value={settings.email}
                      onChange={handleInputChange}
                      className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-medium text-slate-800"
                      placeholder="admin@company.com"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><FaPhone /></span>
                    <input
                      type="text"
                      name="phone"
                      value={settings.phone}
                      onChange={handleInputChange}
                      className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-medium text-slate-800"
                      placeholder="+91 9876543210"
                    />
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Registered Address</label>
                  <div className="relative">
                    <span className="absolute top-3 left-3 text-slate-400"><FaMapMarkerAlt /></span>
                    <textarea
                      name="address"
                      value={settings.address}
                      onChange={handleInputChange}
                      rows="3"
                      className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-medium text-slate-800 resize-none"
                      placeholder="Enter full address"
                    ></textarea>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-slate-50 px-8 py-4 border-t border-slate-200 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-xl hover:bg-blue-700 hover:shadow-lg transition-all font-medium disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <FaSave />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CompanySettings;
