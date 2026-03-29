import React, { useState } from "react";
import { useAdmin } from "../Context/AdminContext";
import { useNavigate } from "react-router-dom";
import { FaLock, FaEnvelope, FaShieldAlt } from "react-icons/fa";
import { toast } from "react-toastify";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAdmin();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const result = await login(email, password);

    if (result.success) {
      toast.success("Login Successful");
      const adminData = JSON.parse(localStorage.getItem("adminData"));
      if (adminData.role === 'delivery_boy') {
        navigate("/delivery-boy/dashboard");
      } else {
        navigate("/admin/dashboard");
      }
    } else {
      toast.error(result.message);
    }
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-green-600/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px]"></div>
      </div>

      <div className="w-full max-w-md relative animate-in fade-in zoom-in duration-500">
        <div className="bg-slate-800/50 backdrop-blur-2xl border border-slate-700/50 rounded-[2.5rem] p-6 md:p-8 shadow-2xl">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-green-600/20 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-green-500/20 shadow-lg shadow-green-600/10">
              <FaShieldAlt className="text-2xl text-green-500" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2 tracking-tight">Admin & Delivery Login</h1>
            <p className="text-slate-400 font-light uppercase tracking-widest text-[10px]">Admin / Delivery Access</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Email</label>
              <div className="relative group">
                <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-green-500 transition-colors" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-900/50 border border-slate-700 rounded-2xl px-12 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-500/10 transition-all"
                  placeholder="staff@vasmi.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Passkey</label>
              <div className="relative group">
                <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-green-500 transition-colors" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-900/50 border border-slate-700 rounded-2xl px-12 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-500/10 transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3.5 rounded-2xl transition-all shadow-xl shadow-green-600/20 active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3 mt-2"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Login</span>
                  <FaShieldAlt className="text-sm opacity-50" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-700/50 text-center">
            <p className="text-[10px] text-slate-500 font-medium uppercase tracking-[0.2em]">
              Authorized Personnel Only
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
