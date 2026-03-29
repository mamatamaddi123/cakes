import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { User, Mail, Phone, MapPin, Upload, Camera, Check, ArrowLeft, ShieldCheck, Sparkles, LogOut } from "lucide-react";
import { UserContext } from "../../Context/UserContext";
import { useNavigate } from "react-router-dom";

import { API_BASE_URL } from "../../config";

axios.defaults.withCredentials = true;

const UserProfile = () => {
  const { user: contextUser, fetchUser, logout } = useContext(UserContext);
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullname: "",
    email: "",
    phonenumber: "",
    address: "",
    gender: "",
    profile: null,
  });
  const [currentProfileUrl, setCurrentProfileUrl] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [userId, setUserId] = useState(null);
  const [initialLoad, setInitialLoad] = useState(true);

  // Function to load profile data
  const loadProfileData = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/users`, {
        withCredentials: true,
      });

      if (res.data.success && res.data.user) {
        const user = res.data.user;
        setUserId(user.id);
        setForm({
          fullname: user.fullname || "",
          email: user.email || "",
          phonenumber: user.phonenumber || "",
          address: user.address || "",
          gender: user.gender || "",
          profile: null,
        });
        
        if (user.profileUrl) {
          setCurrentProfileUrl(user.profileUrl);
          setPreviewUrl(user.profileUrl);
        }
      }
    } catch (err) {
      console.error("Error loading profile:", err);
      toast.error("Failed to load profile data");
    } finally {
      if (initialLoad) setInitialLoad(false);
    }
  };

  useEffect(() => {
    loadProfileData();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "profile" && files && files.length > 0) {
      const file = files[0];
      if (!file.type.startsWith('image/')) return toast.error("Select a valid image file");
      if (file.size > 15 * 1024 * 1024) return toast.error("File size must be less than 15MB");
      setForm({ ...form, profile: file });
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userId) return toast.error("User not found");
    if (!form.gender) return toast.error("Select your gender");
    if (!form.address) return toast.error("Enter your address");

    setIsLoading(true);
    setIsSuccess(false);

    try {
      const formData = new FormData();
      formData.append("fullname", form.fullname);
      formData.append("gender", form.gender);
      formData.append("address", form.address);
      if (form.profile) formData.append("profile", form.profile);

      const response = await axios.put(
        `${API_BASE_URL}/api/users/${userId}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" }, withCredentials: true }
      );

      if (response.data.success) {
        toast.success("Profile updated");
        setIsSuccess(true);
        setForm(prev => ({ ...prev, profile: null }));
        await Promise.all([fetchUser(), loadProfileData()]);
        setTimeout(() => setIsSuccess(false), 3000);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
      setPreviewUrl(currentProfileUrl);
      setForm(prev => ({ ...prev, profile: null }));
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (initialLoad) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-2 border-green-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em]">Personalizing...</p>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen py-16 px-4 md:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Navigation */}
        <div className="mb-16 flex justify-between items-center animate-in fade-in slide-in-from-bottom duration-700">
           <button onClick={() => navigate(-1)} className="group flex items-center text-slate-400 hover:text-slate-900 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Back to Store</span>
          </button>
          
          <button onClick={handleLogout} className="group flex items-center text-slate-400 hover:text-red-500 transition-colors">
            <LogOut className="w-4 h-4 mr-2" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Sign Out</span>
          </button>
        </div>

        <div className="grid lg:grid-cols-12 gap-16 lg:gap-24">
          {/* Left Column: Avatar & Summary */}
          <div className="lg:col-span-5 space-y-10 animate-in fade-in slide-in-from-left duration-1000">
             <div className="space-y-4">
                <span className="text-green-600 font-bold text-[10px] uppercase tracking-[0.4em] block">Member Profile</span>
                <h1 className="text-4xl md:text-6xl font-extralight text-slate-900 tracking-tighter leading-[1.1]">
                  Self <span className="font-normal text-green-600 italic">Settings</span>
                </h1>
                <p className="text-slate-500 font-light text-lg">Manage your identity and preferences within the Vasmi organic companion.</p>
             </div>

             <div className="relative group w-48 h-48 mx-auto lg:mx-0">
                <div className="w-full h-full rounded-[3rem] bg-slate-50 border border-slate-100 overflow-hidden shadow-2xl shadow-green-900/5 transition-transform duration-700 group-hover:scale-[1.02]">
                   {previewUrl ? (
                      <img src={previewUrl} className="w-full h-full object-cover" alt="" />
                   ) : (
                      <div className="w-full h-full flex items-center justify-center text-6xl font-normal text-slate-200 uppercase tracking-tighter">
                         {form.fullname?.charAt(0) || "U"}
                      </div>
                   )}
                </div>
                <label className="absolute -bottom-4 -right-4 w-14 h-14 bg-slate-900 text-white rounded-2xl flex items-center justify-center cursor-pointer shadow-xl hover:bg-green-600 transition-colors z-10 group-active:scale-90">
                   <Camera className="w-5 h-5" />
                   <input type="file" name="profile" accept="image/*" onChange={handleChange} className="hidden" />
                </label>
             </div>

             <div className="pt-8 space-y-6">
                <div className="flex items-center gap-4 text-slate-900">
                   <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center"><ShieldCheck className="w-5 h-5"/></div>
                   <div className="space-y-0.5">
                      <p className="text-xs font-bold uppercase tracking-widest">Account Status</p>
                      <p className="text-sm text-slate-500 font-light">Verified Organic Member</p>
                   </div>
                </div>
               
             </div>
          </div>

          {/* Right Column: Form */}
          <div className="lg:col-span-7 animate-in fade-in slide-in-from-right duration-1000">
             <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid md:grid-cols-2 gap-8">
                   <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Full Name</label>
                      <div className="relative">
                        <User className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                        <input type="text" name="fullname" value={form.fullname} readOnly className="w-full pl-8 py-3 bg-transparent border-b border-slate-100 text-slate-900 focus:outline-none focus:border-green-600 transition-colors font-normal tracking-tight cursor-not-allowed opacity-50" />
                      </div>
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Identity ID</label>
                      <div className="relative">
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 transition-colors">#</div>
                        <input type="text" value={`VSM-${userId || "..."}`} readOnly className="w-full pl-8 py-3 bg-transparent border-b border-slate-100 text-slate-900 focus:outline-none focus:border-green-600 transition-colors font-normal tracking-tight cursor-not-allowed opacity-50" />
                      </div>
                   </div>
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Email Address</label>
                   <div className="relative">
                     <Mail className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                     <input type="email" name="email" value={form.email} readOnly className="w-full pl-8 py-3 bg-transparent border-b border-slate-100 text-slate-900 focus:outline-none focus:border-green-600 transition-colors font-normal tracking-tight cursor-not-allowed opacity-50" />
                   </div>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                   <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Phone Number</label>
                      <div className="relative">
                        <Phone className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                        <input type="text" value={form.phonenumber} readOnly className="w-full pl-8 py-3 bg-transparent border-b border-slate-100 text-slate-900 focus:outline-none focus:border-green-600 transition-colors font-normal tracking-tight cursor-not-allowed opacity-50" />
                      </div>
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Gender Profile</label>
                      <select name="gender" value={form.gender} onChange={handleChange} className="w-full py-3 bg-transparent border-b border-slate-100 text-slate-900 focus:outline-none focus:border-green-600 transition-colors font-normal tracking-tight cursor-pointer appearance-none">
                         <option value="">Select Gender</option>
                         <option value="Male">Male</option>
                         <option value="Female">Female</option>
                         <option value="Other">Other</option>
                      </select>
                   </div>
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Primary Shipping Residence</label>
                   <div className="relative">
                     <MapPin className="absolute left-0 top-4 w-4 h-4 text-slate-300" />
                     <textarea name="address" value={form.address} onChange={handleChange} rows="3" className="w-full pl-8 py-3 bg-transparent border-b border-slate-100 text-slate-900 focus:outline-none focus:border-green-600 transition-colors font-normal tracking-tight resize-none" placeholder="Enter your full address..." />
                   </div>
                </div>

                <div className="pt-8">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className={`w-full group py-5 rounded-2xl font-bold uppercase tracking-[0.3em] text-xs transition-all duration-500 shadow-2xl active:scale-[0.98] ${
                        isLoading ? "bg-slate-100 text-slate-300 cursor-not-allowed shadow-none" : 
                        isSuccess ? "bg-green-600 text-white shadow-green-600/20" : 
                        "bg-slate-900 text-white shadow-slate-900/20 hover:bg-slate-800"
                      }`}
                    >
                      {isLoading ? "Preserving Data..." : isSuccess ? (
                        <div className="flex items-center justify-center gap-2">
                           <Check className="w-4 h-4" />
                           <span>Update Successful</span>
                        </div>
                      ) : "Confirm Changes"}
                    </button>
                </div>
             </form>

             <div className="mt-16 p-8 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-4">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Data Privacy</p>
                <p className="text-xs text-slate-500 font-light leading-relaxed">Your data is secured using TLS 1.3 encryption. We never share your personal information with third parties. Learn more in our <span className="text-green-600 font-normal underline cursor-pointer">Privacy Charter</span>.</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
