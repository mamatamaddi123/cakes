import { API_BASE_URL } from "../../config";
// src/Pages/RegisterPooja.jsx
import React from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const Register = () => {
  const navigate = useNavigate();

  const [form, setForm] = React.useState({
    fullname: "",
    email: "",
    phonenumber: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = React.useState({});
  const [isLoading, setIsLoading] = React.useState(false);

  const validate = () => {
    const newErrors = {};
    if (!form.fullname.trim()) newErrors.fullname = "Full Name is required";
    if (!form.email) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) newErrors.email = "Invalid email format";

    if (!form.phonenumber) newErrors.phonenumber = "Phone number is required";
    else if (!/^\d{10}$/.test(form.phonenumber)) newErrors.phonenumber = "Enter a valid 10-digit phone number";

    if (!form.password) newErrors.password = "Password is required";
    else if (form.password.length < 6) newErrors.password = "Password must be at least 6 characters";

    if (!form.confirmPassword) newErrors.confirmPassword = "Confirm your password";
    else if (form.password !== form.confirmPassword) newErrors.confirmPassword = "Passwords do not match";

    return newErrors;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);

    try {
      // Check if the server is running first
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const res = await fetch(`${API_BASE_URL}/api/register`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        credentials: "include",
        signal: controller.signal,
        body: JSON.stringify({
          fullname: form.fullname,
          email: form.email,
          phonenumber: form.phonenumber,
          password: form.password,
        }),
      });

      clearTimeout(timeoutId);

      // Check if response is JSON
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Server returned non-JSON response");
      }

      const data = await res.json();

      if (res.ok) {
        toast.success("Registration successful!");
        setForm({
          fullname: "",
          email: "",
          phonenumber: "",
          password: "",
          confirmPassword: "",
        });
        setErrors({});
        navigate("/login");
      } else {
        toast.error(data.message || "Registration failed");
      }
    } catch (err) {
      console.error("Registration error:", err);
      
      if (err.name === 'AbortError') {
        toast.error("Request timeout. Please check your internet connection and try again.");
      } else if (err.message.includes('fetch')) {
        toast.error("Cannot connect to server. Please ensure the backend server is running on port 5000.");
      } else {
        toast.error(err.message || "Something went wrong. Please try again later.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6] relative overflow-hidden px-4 py-12 md:py-16">
      <div className="w-full max-w-md relative z-10 animate-in fade-in slide-in-from-bottom duration-700">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-8 md:p-10">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-slate-900 mb-2">
                Create Account
              </h2>
              <p className="text-slate-500 text-sm">Join the Vasmi family for sweet celebrations</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                <input
                  type="text"
                  name="fullname"
                  placeholder="John Doe"
                  value={form.fullname}
                  onChange={handleChange}
                  disabled={isLoading}
                  className={`w-full px-4 py-3 bg-slate-50 border rounded-xl focus:bg-white focus:outline-none transition-all duration-300 text-sm ${
                    errors.fullname ? "border-red-200 focus:border-red-500 bg-red-50/30" : "border-slate-200 focus:border-slate-900"
                  }`}
                />
                {errors.fullname && <p className="text-red-500 text-[10px] font-bold uppercase tracking-wider ml-1">{errors.fullname}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Email</label>
                <input
                  type="email"
                  name="email"
                  placeholder="name@email.com"
                  value={form.email}
                  onChange={handleChange}
                  disabled={isLoading}
                  className={`w-full px-4 py-3 bg-slate-50 border rounded-xl focus:bg-white focus:outline-none transition-all duration-300 text-sm ${
                    errors.email ? "border-red-200 focus:border-red-500 bg-red-50/30" : "border-slate-200 focus:border-slate-900"
                  }`}
                />
                {errors.email && <p className="text-red-500 text-[10px] font-bold uppercase tracking-wider ml-1">{errors.email}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Phone</label>
                <input
                  type="text"
                  name="phonenumber"
                  placeholder="10-digit number"
                  value={form.phonenumber}
                  onChange={handleChange}
                  disabled={isLoading}
                  className={`w-full px-4 py-3 bg-slate-50 border rounded-xl focus:bg-white focus:outline-none transition-all duration-300 text-sm ${
                    errors.phonenumber ? "border-red-200 focus:border-red-500 bg-red-50/30" : "border-slate-200 focus:border-slate-900"
                  }`}
                />
                {errors.phonenumber && <p className="text-red-500 text-[10px] font-bold uppercase tracking-wider ml-1">{errors.phonenumber}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Password</label>
                <input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  disabled={isLoading}
                  className={`w-full px-4 py-3 bg-slate-50 border rounded-xl focus:bg-white focus:outline-none transition-all duration-300 text-sm ${
                    errors.password ? "border-red-200 focus:border-red-500 bg-red-50/30" : "border-slate-200 focus:border-slate-900"
                  }`}
                />
                {errors.password && <p className="text-red-500 text-[10px] font-bold uppercase tracking-wider ml-1">{errors.password}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Confirm</label>
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="••••••••"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  disabled={isLoading}
                  className={`w-full px-4 py-3 bg-slate-50 border rounded-xl focus:bg-white focus:outline-none transition-all duration-300 text-sm ${
                    errors.confirmPassword ? "border-red-200 focus:border-red-500 bg-red-50/30" : "border-slate-200 focus:border-slate-900"
                  }`}
                />
                {errors.confirmPassword && <p className="text-red-500 text-[10px] font-bold uppercase tracking-wider ml-1">{errors.confirmPassword}</p>}
              </div>

              <div className="md:col-span-2 pt-4">
                <button
                  type="submit"
                  disabled={isLoading}
                  className={`w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-xl transition-all duration-300 active:scale-[0.98] ${
                    isLoading ? "opacity-70 cursor-not-allowed" : ""
                  }`}
                >
                  {isLoading ? "Creating Account..." : "Create Account"}
                </button>
              </div>
            </form>

            <div className="mt-10 text-center">
              <p className="text-slate-400 text-xs font-medium">
                Already have an account?{" "}
                <button 
                  onClick={() => navigate("/login")} 
                  className="text-slate-900 font-semibold hover:underline underline-offset-4"
                  disabled={isLoading}
                >
                  Log in here
                </button>
              </p>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
