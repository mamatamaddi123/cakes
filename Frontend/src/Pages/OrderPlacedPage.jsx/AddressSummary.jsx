import { API_BASE_URL } from "../../config";
import React, { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../../Context/UserContext";
import { toast } from "react-toastify";
import {
  MapPin,
  Edit3,
  XCircle,
  Plus,
  ChevronRight,
  ArrowLeft,
  Truck,
  CheckCircle2,
  Package,
  CreditCard,
  CheckCircle,
  X
} from "lucide-react";

const API_URL = `${API_BASE_URL}/api/order`;

export default function AddressSummary() {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [addressesList, setAddressesList] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [deliveryStatus, setDeliveryStatus] = useState({}); // { addressId: { available: true/false, message: "" } }
  const [isValidating, setIsValidating] = useState(false);
  const navigate = useNavigate();
  const { user } = useContext(UserContext);

  const [formData, setFormData] = useState({
    type: "home",
    name: "",
    phone: "",
    address: "",
    city: "",
    zipCode: "",
    country: "India",
    isDefault: false,
  });

  // Checkout steps - Keeping data consistent
  const steps = [
    { id: 1, name: "Login", icon: CheckCircle2, completed: true },
    { id: 2, name: "Address", icon: MapPin, completed: false },
    { id: 3, name: "Order", icon: Package, completed: false },
    { id: 4, name: "Payment", icon: CreditCard, completed: false },
    { id: 5, name: "Confirmation", icon: CheckCircle, completed: false },
  ];

  const fetchAddresses = async () => {
    if (!user?.id) return;
    try {
      const res = await fetch(`${API_URL}/${user.id}`);
      const data = await res.json();
      setAddressesList(data || []);
      
      if (data && data.length > 0) {
        // Automatically check delivery for all addresses
        await checkDeliveryForAddresses(data);
      } else {
        setSelectedAddressId(null);
      }
    } catch (error) {
      console.error("Addresses fetch error:", error);
      setAddressesList([]);
      setSelectedAddressId(null);
    }
  };

  const checkDeliveryForAddresses = async (addresses) => {
    try {
      setIsValidating(true);
      const statusMap = {};
      
      const checkPromises = addresses.map(async (addr) => {
        const pincode = addr.pincode || addr.zipCode;
        if (!pincode) {
          statusMap[addr.id] = { available: false, message: "No pincode" };
          return;
        }

        try {
          const checkRes = await fetch(`${API_BASE_URL}/api/pincode/check-delivery/${pincode}`);
          const checkData = await checkRes.json();
          statusMap[addr.id] = { 
            available: checkData.success && checkData.available, 
            message: checkData.message 
          };
        } catch (err) {
          statusMap[addr.id] = { available: false, message: "Validation failed" };
        }
      });

      await Promise.all(checkPromises);
      setDeliveryStatus(statusMap);

      // Auto-select the first DELIVERABLE address if none selected or if previously selected is non-deliverable
      const storedAddressId = localStorage.getItem('selectedAddressId');
      let foundSelected = false;

      if (storedAddressId) {
        const prevSelected = addresses.find(addr => String(addr.id) === String(storedAddressId));
        if (prevSelected && statusMap[prevSelected.id]?.available) {
          setSelectedAddressId(String(prevSelected.id));
          foundSelected = true;
        }
      }

      if (!foundSelected) {
        const firstDeliverable = addresses.find(addr => statusMap[addr.id]?.available);
        if (firstDeliverable) {
          setSelectedAddressId(String(firstDeliverable.id));
          localStorage.setItem('selectedAddressId', String(firstDeliverable.id));
          localStorage.setItem('selectedAddress', JSON.stringify(firstDeliverable));
        } else {
          setSelectedAddressId(null);
        }
      }

    } catch (error) {
      console.error("Error validating delivery:", error);
    } finally {
      setIsValidating(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const addressData = {
        userId: user.id,
        full_name: formData.name,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        pincode: formData.zipCode,
      };

      let url, method;
      if (editingId) {
        url = `${API_URL}/update/${editingId}`;
        method = "PUT";
      } else {
        url = `${API_URL}/add`;
        method = "POST";
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addressData),
      });

      if (!res.ok) throw new Error("Failed to save address");

      await fetchAddresses();
      resetForm();
      toast.success(editingId ? "Address updated" : "Address added");
    } catch (error) {
      toast.error("Failed to save address");
    }
  };

  const handleEdit = (address) => {
    setFormData({
      type: "home",
      name: address.full_name || address.name,
      phone: address.phone,
      address: address.address,
      city: address.city,
      zipCode: address.pincode || address.zipCode,
      country: "India",
      isDefault: address.isDefault || false,
    });
    setEditingId(address.id);
    setShowForm(true);
  };

  const handleDelete = async (addressId) => {
    if (window.confirm("Delete this address?")) {
      try {
        const res = await fetch(`${API_URL}/delete/${addressId}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Failed to delete address");
        await fetchAddresses();
        toast.info("Address removed");
      } catch (error) {
        toast.error("Failed to delete address");
      }
    }
  };

  const handleAddressSelect = (addressId) => {
    const stringAddressId = String(addressId);
    
    // Check if address is deliverable
    if (deliveryStatus[addressId] && !deliveryStatus[addressId].available) {
      toast.error("Delivery is not available for this pincode. Please select another address.");
      return;
    }

    setSelectedAddressId(stringAddressId);
    localStorage.setItem('selectedAddressId', stringAddressId);
    const selectedAddress = addressesList.find(addr => String(addr.id) === stringAddressId);
    if (selectedAddress) {
      localStorage.setItem('selectedAddress', JSON.stringify(selectedAddress));
    }
  };

  const resetForm = () => {
    setFormData({
      type: "home",
      name: "",
      phone: "",
      address: "",
      city: "",
      zipCode: "",
      country: "India",
      isDefault: false,
    });
    setShowForm(false);
    setEditingId(null);
  };

  const handleContinue = () => {
    if (selectedAddressId) {
      const selectedAddress = addressesList.find(addr => String(addr.id) === String(selectedAddressId));
      if (selectedAddress) {
        localStorage.setItem('selectedAddressId', String(selectedAddressId));
        localStorage.setItem('selectedAddress', JSON.stringify(selectedAddress));
      }
      navigate("/checkout-summary");
    } else {
      toast.warning("Please select a delivery address");
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  useEffect(() => {
    if (user?.id) {
      fetchAddresses();
    } else {
      navigate("/checkout-login");
    }
  }, [user, navigate]);

  return (
    <div className="bg-[#FAF9F6] min-h-screen py-10 px-4 md:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Back navigation */}
        <div className="mb-8">
          <button
            onClick={handleBack}
            className="group flex items-center text-slate-500 hover:text-slate-900 transition-colors text-xs font-semibold uppercase tracking-wider"
          >
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to Step 1
          </button>
        </div>

        {/* Progress Bar */}
        <div className="max-w-3xl mx-auto mb-16">
          <div className="relative flex justify-between">
            <div className="absolute top-1/2 left-0 w-full h-px bg-slate-200 -translate-y-1/2 -z-10"></div>
            {steps.map((step) => (
              <div key={step.id} className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors border ${
                  step.completed ? "bg-slate-900 border-slate-900 text-white" : step.id === 2 ? "bg-white border-slate-900 text-slate-900 shadow-sm" : "bg-white border-slate-200 text-slate-400"
                }`}>
                  <step.icon className="w-4 h-4" />
                </div>
                <span className={`mt-2 text-[10px] font-semibold uppercase tracking-widest ${
                  step.completed || step.id === 2 ? "text-slate-900" : "text-slate-400"
                }`}>
                  {step.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-10">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-semibold text-slate-900 tracking-tight">
              Where should we deliver?
            </h1>
            <p className="text-slate-500 font-medium text-base">
              Select your preferred shipping destination or add a new one for your package to reach you safely.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {addressesList.map((addr) => {
              const status = deliveryStatus[addr.id];
              const isAvailable = status?.available;
              const isDeliverable = status === undefined || isAvailable; // Default to true if not yet validated
              
              return (
                <div
                  key={addr.id}
                  onClick={() => isDeliverable && handleAddressSelect(addr.id)}
                  className={`group relative p-6 rounded-2xl border transition-all shadow-sm ${
                    selectedAddressId === String(addr.id)
                      ? "bg-slate-50 border-slate-900 ring-1 ring-slate-900"
                      : isDeliverable 
                        ? "bg-white border-slate-200 hover:border-slate-300 cursor-pointer" 
                        : "bg-slate-50 opacity-60 border-slate-200 cursor-not-allowed"
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1 pr-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base font-semibold text-slate-900 tracking-tight">
                            {addr.full_name || addr.name}
                          </h3>
                          {addr.isDefault && (
                            <span className="bg-slate-100 text-slate-600 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full">Default</span>
                          )}
                        </div>
                        <p className="text-xs font-semibold text-slate-500 tracking-wide mt-1">
                          {addr.phone}
                        </p>
                      </div>
                      <div className={`w-6 h-6 rounded-full border flex items-center justify-center flex-shrink-0 transition-colors ${
                        selectedAddressId === String(addr.id) ? "bg-slate-900 border-slate-900" : "border-slate-300"
                      }`}>
                          {selectedAddressId === String(addr.id) && <CheckCircle2 className="w-4 h-4 text-white" />}
                      </div>
                    </div>
                    
                    <p className="text-sm text-slate-600 leading-relaxed min-h-[40px]">
                      {addr.address}, {addr.city}, {addr.pincode || addr.zipCode}
                    </p>

                    {/* Delivery Status Badge */}
                    <div className="flex items-center gap-2">
                       {isValidating ? (
                         <div className="flex items-center gap-2 text-slate-400">
                           <div className="w-3 h-3 border-2 border-slate-300 border-t-slate-500 rounded-full animate-spin"></div>
                           <span className="text-[10px] font-bold uppercase tracking-wider">Validating...</span>
                         </div>
                       ) : status ? (
                         isAvailable ? (
                            <div className="flex items-center gap-1.5 text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                               <Truck className="w-3 h-3" />
                               <span className="text-[10px] font-bold uppercase tracking-wider">Ready for Delivery</span>
                            </div>
                         ) : (
                            <div className="flex items-center gap-1.5 text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                               <XCircle className="w-3 h-3" />
                               <span className="text-[10px] font-bold uppercase tracking-wider">Delivery Not Available</span>
                            </div>
                         )
                       ) : null}
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex gap-4">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleEdit(addr); }}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors flex items-center gap-1.5"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(addr.id); }}
                        className="text-xs font-semibold text-slate-500 hover:text-red-500 transition-colors flex items-center gap-1.5"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Add New Card */}
            <button
              onClick={() => setShowForm(true)}
              className="group p-6 rounded-2xl border-2 border-dashed border-slate-200 hover:border-slate-400 hover:bg-slate-50 transition-colors flex flex-col items-center justify-center gap-3 min-h-[220px]"
            >
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-slate-200 transition-colors">
                <Plus className="w-5 h-5 text-slate-600" />
              </div>
              <p className="text-sm font-semibold text-slate-600">Add New Address</p>
            </button>
          </div>
        </div>

        {/* Global Action Button */}
        <div className="mt-12 pt-8 border-t border-slate-200 flex justify-end">
           <button
             onClick={handleContinue}
             disabled={!selectedAddressId}
             className="w-full sm:w-auto px-8 py-3.5 bg-slate-900 hover:bg-rose-600 text-white font-semibold rounded-lg shadow-sm transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed uppercase tracking-wide text-sm flex items-center justify-center gap-2"
           >
             Continue to Order Summary
             <ChevronRight className="w-4 h-4" />
           </button>
        </div>
      </div>

      {/* Address Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 sm:p-6">
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-xl max-h-[90vh] flex flex-col">
            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
              <div>
                <h3 className="text-lg font-semibold text-slate-900 tracking-tight">
                  {editingId ? "Update Address" : "New Address"}
                </h3>
              </div>
              <button onClick={resetForm} className="text-slate-400 hover:text-slate-900 transition-colors p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto px-6 py-6 custom-scrollbar">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">Full Name</label>
                    <input
                      type="text"
                      name="name"
                      placeholder="Receiver's name"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full bg-white border border-slate-300 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 transition-colors placeholder:text-slate-400"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      placeholder="Mobile contact"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full bg-white border border-slate-300 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 transition-colors placeholder:text-slate-400"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Street Address</label>
                  <textarea
                    name="address"
                    placeholder="Physical location"
                    value={formData.address}
                    onChange={handleChange}
                    rows="3"
                    className="w-full bg-white border border-slate-300 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 transition-colors resize-none placeholder:text-slate-400"
                    required
                  ></textarea>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">City</label>
                    <input
                      type="text"
                      name="city"
                      placeholder="City"
                      value={formData.city}
                      onChange={handleChange}
                      className="w-full bg-white border border-slate-300 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 transition-colors placeholder:text-slate-400"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">Pincode</label>
                    <input
                      type="text"
                      name="zipCode"
                      placeholder="Zip code"
                      value={formData.zipCode}
                      onChange={handleChange}
                      maxLength="6"
                      className="w-full bg-white border border-slate-300 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 transition-colors placeholder:text-slate-400"
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    name="isDefault"
                    id="isDefault"
                    checked={formData.isDefault}
                    onChange={handleChange}
                    className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900 transition-colors cursor-pointer"
                  />
                  <label htmlFor="isDefault" className="text-sm text-slate-700 font-medium cursor-pointer">Set as default address</label>
                </div>

                <div className="pt-6">
                   <button
                    type="submit"
                    className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg transition-colors text-sm shadow-sm"
                  >
                    {editingId ? "Save Changes" : "Save Address"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
