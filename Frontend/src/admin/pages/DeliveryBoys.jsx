import { API_BASE_URL } from "../../config";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaUserPlus, FaEdit, FaTrash, FaMotorcycle, FaPhone, FaEnvelope } from "react-icons/fa";
import { toast } from "react-toastify";

const DeliveryBoys = () => {
  const [deliveryBoys, setDeliveryBoys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingBoy, setEditingBoy] = useState(null);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", password: "" });

  const fetchDeliveryBoys = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/admin/delivery-boys/all`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` }
      });
      setDeliveryBoys(response.data.deliveryBoys);
    } catch (error) {
      toast.error("Failed to fetch delivery boys");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveryBoys();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingBoy) {
        await axios.put(`${API_BASE_URL}/api/admin/delivery-boys/update/${editingBoy.id}`, formData, {
          headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` }
        });
        toast.success("Delivery boy updated");
      } else {
        await axios.post(`${API_BASE_URL}/api/admin/delivery-boys/add`, formData, {
          headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` }
        });
        toast.success("Delivery boy added");
      }
      setShowModal(false);
      setEditingBoy(null);
      setFormData({ name: "", email: "", phone: "", password: "" });
      fetchDeliveryBoys();
    } catch (error) {
      toast.error(error.response?.data?.message || "Operation failed");
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Delivery Boys</h1>
          <p className="text-slate-500 text-sm">Manage your delivery fleet</p>
        </div>
        <button
          onClick={() => { setShowModal(true); setEditingBoy(null); }}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-green-600/20"
        >
          <FaUserPlus /> Add Delivery Boy
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {deliveryBoys.map((boy) => (
          <div key={boy.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center">
                <FaMotorcycle className="text-2xl text-green-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-lg">{boy.name}</h3>
                <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Active</span>
              </div>
            </div>
            
            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-3 text-slate-500 text-sm">
                <FaEnvelope className="text-slate-400" />
                <span>{boy.email}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-500 text-sm">
                <FaPhone className="text-slate-400" />
                <span>{boy.phone || "No phone"}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => { setEditingBoy(boy); setFormData({ name: boy.name, email: boy.email, phone: boy.phone || "", password: "" }); setShowModal(true); }}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 p-2.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all"
              >
                <FaEdit /> Edit
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">{editingBoy ? "Edit Delivery Boy" : "Add Delivery Boy"}</h2>
              <p className="text-slate-500 text-sm mb-6">Enter details for the delivery person</p>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all outline-none"
                    placeholder="Enter full name"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all outline-none"
                    placeholder="Enter email"
                  />
                </div>
                <div>
                   <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">Phone Number</label>
                   <input
                     type="text"
                     value={formData.phone}
                     onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                     className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all outline-none"
                     placeholder="Enter phone number"
                   />
                </div>
                {!editingBoy && (
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">Password</label>
                    <input
                      type="password"
                      required
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all outline-none"
                      placeholder="Enter password"
                    />
                  </div>
                )}
                
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-4 rounded-2xl font-bold transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white py-4 rounded-2xl font-bold transition-all shadow-lg shadow-green-600/20"
                  >
                    {editingBoy ? "Update Boy" : "Save Delivery Boy"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeliveryBoys;
