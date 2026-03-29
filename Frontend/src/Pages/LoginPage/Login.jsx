import React, { useState, useContext, useEffect } from "react";
import { toast } from "react-toastify";
import { useNavigate, Link } from "react-router-dom";
import { UserContext } from "../../Context/UserContext";
import { useCart } from "../../Context/CartContext";
import cakeImg from "../../assets/cake.png";
import {
  FaEnvelope,
  FaLock,
  FaArrowRight,
  FaGoogle,
  FaFacebookF,
  FaEye,
  FaEyeSlash,
  FaShieldAlt,
  FaCheckCircle,
  FaStar,
} from "react-icons/fa";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [mounted, setMounted] = useState(false);

  const { login } = useContext(UserContext);
  const { mergeGuestCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    setMounted(true);
  }, []);

  const validateForm = () => {
    const newErrors = {};
    if (!email) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email))
      newErrors.email = "Enter a valid email";

    if (!password) newErrors.password = "Password is required";
    else if (password.length < 6) newErrors.password = "Minimum 6 characters";

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    try {
      const res = await login({ email, password, rememberMe });
      if (res.success) {
        if (res.data && res.data.user && res.data.user.id) {
          await mergeGuestCart(res.data.user.id);
        }
        toast.success("Login successful");
        navigate("/");
      } else {
        toast.error(res.error || "Login failed ❌");
      }
    } catch (err) {
      console.error("Login error:", err);
      toast.error("Something went wrong. Please try again later ❌");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#fffafa] font-sans selection:bg-rose-100 selection:text-rose-900">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');
        
        body { font-family: 'Outfit', sans-serif; }

        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }

        @keyframes shine {
          0% { left: -100%; }
          100% { left: 100%; }
        }

        @keyframes float {
          0% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(2deg); }
          100% { transform: translateY(0px) rotate(0deg); }
        }

        .animate-blob { animation: blob 7s infinite alternate; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-4000 { animation-delay: 4s; }
        
        .glass-panel {
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.3);
        }

        .brand-gradient {
          background: linear-gradient(135deg, #ad1457 0%, #d81b60 50%, #ec407a 100%);
        }

        .btn-shine {
          position: relative;
          overflow: hidden;
        }

        .btn-shine::after {
          content: "";
          position: absolute;
          top: -50%;
          left: -60%;
          width: 20%;
          height: 200%;
          background: rgba(255, 255, 255, 0.2);
          transform: rotate(30deg);
          transition: all 0.1s;
          animation: shine 4s infinite linear;
        }

        .input-glow:focus {
          box-shadow: 0 0 0 4px rgba(173, 20, 87, 0.1);
        }
      `}</style>

      {/* Background Blobs */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-pink-100 rounded-full blur-[100px] opacity-60 animate-blob"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#ad145715] rounded-full blur-[100px] opacity-60 animate-blob animation-delay-2000"></div>
        <div className="absolute top-[30%] left-[40%] w-[30%] h-[30%] bg-rose-50 rounded-full blur-[100px] opacity-60 animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-4">
        <div
          className={`w-full max-w-[1100px] transition-all duration-1000 transform ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'}`}
        >
          <div className="glass-panel rounded-[30px] lg:rounded-[40px] shadow-[0_32px_80px_-16px_rgba(173,20,87,0.12)] overflow-hidden flex flex-col lg:flex-row min-h-[auto] lg:min-h-[550px] border border-white/50">

            {/* Left Panel: Narrative Side */}
            <div className="w-full lg:w-[35%] brand-gradient p-8 lg:p-14 relative overflow-hidden border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col items-center justify-center">
              {/* Abstract decorative circles */}
              <div className="absolute top-[-50px] right-[-50px] w-64 h-64 border-[40px] border-white/10 rounded-full"></div>
              <div className="absolute bottom-[-30px] left-[-30px] w-40 h-40 border-[20px] border-white/5 rounded-full"></div>

              <div className="relative z-10 w-full flex flex-col items-center text-center space-y-6 lg:space-y-12">
                <div className="w-full">
                  <Link to="/" className="inline-flex items-center space-x-2 text-white/95 group">
                    <div className="w-8 h-8 lg:w-10 lg:h-10 bg-white rounded-lg lg:rounded-xl flex items-center justify-center text-[#ad1457] shadow-lg group-hover:scale-110 transition-transform">
                      <span className="font-bold text-lg lg:text-xl">C</span>
                    </div>
                    <span className="font-bold text-base lg:text-lg tracking-tight">CakeTimeVizag</span>
                  </Link>

                  <div className="mt-4 lg:mt-8">
                    <h2 className="text-2xl lg:text-4xl font-extrabold text-white leading-tight">
                      Start Your Sweet <br />
                      <span className="text-white/80">Journey Today.</span>
                    </h2>
                  </div>
                </div>

                <div className="relative w-full hidden sm:flex flex-col items-center px-4">
                  <img
                    src={cakeImg}
                    alt="Delicious Cake"
                    className="w-full max-w-[140px] lg:max-w-[240px] drop-shadow-[0_20px_40px_rgba(0,0,0,0.3)] opacity-95 hover:opacity-100 transition-all duration-300 transform-gpu hover:scale-105"
                    style={{
                      filter: "brightness(1.05) contrast(1.05)",
                    }}
                  />
                  <div className="mt-4 lg:mt-6 w-3/4 h-4 lg:h-6 bg-black/10 blur-xl rounded-[100%] opacity-40"></div>
                </div>
              </div>
            </div>

            {/* Right Panel: Form Side */}
            <div className="w-full lg:w-[65%] p-6 lg:p-16 xl:p-20 bg-white/40 flex flex-col justify-center">
              <div className="max-w-[420px] mx-auto w-full">
                <div className="mb-6 lg:mb-10 text-center lg:text-left">
                  <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">Sign In</h3>
                  <p className="text-slate-500 mt-2 font-medium">Please enter your credentials to access your account.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Email Input */}
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1">Email Address</label>
                    <div className="relative group transition-all duration-300">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <FaEnvelope className="text-slate-400 group-focus-within:text-[#ad1457] transition-colors" />
                      </div>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setErrors(prev => ({ ...prev, email: "" }));
                        }}
                        placeholder="example@mail.com"
                        className={`w-full pl-11 pr-4 py-4 bg-white/60 border-2 rounded-2xl outline-none transition-all duration-300 input-glow font-medium text-slate-800 ${errors.email ? 'border-red-200 focus:border-red-500 bg-red-50/20' : 'border-slate-100 focus:border-[#ad1457] focus:bg-white'
                          }`}
                      />
                    </div>
                    {errors.email && <p className="text-red-500 text-xs font-bold ml-1 animate-fadeIn">{errors.email}</p>}
                  </div>

                  {/* Password Input */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center px-1">
                      <label className="text-sm font-bold text-slate-700">Password</label>
                      <Link to="/forgot-password" title="Click to reset" className="text-xs font-bold text-[#ad1457] hover:underline underline-offset-4 decoration-2">
                        Forgot Password?
                      </Link>
                    </div>
                    <div className="relative group transition-all duration-300">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <FaLock className="text-slate-400 group-focus-within:text-[#ad1457] transition-colors" />
                      </div>
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setErrors(prev => ({ ...prev, password: "" }));
                        }}
                        placeholder="••••••••"
                        className={`w-full pl-11 pr-12 py-4 bg-white/60 border-2 rounded-2xl outline-none transition-all duration-300 input-glow font-medium text-slate-800 ${errors.password ? 'border-red-200 focus:border-red-500 bg-red-50/20' : 'border-slate-100 focus:border-[#ad1457] focus:bg-white'
                          }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-[#ad1457] transition-all"
                      >
                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                    {errors.password && <p className="text-red-500 text-xs font-bold ml-1 animate-fadeIn">{errors.password}</p>}
                  </div>

                  <div className="flex items-center justify-between py-1">
                    <label className="flex items-center group cursor-pointer select-none">
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={() => setRememberMe(!rememberMe)}
                          className="sr-only peer"
                        />
                        <div className="w-5 h-5 border-2 border-slate-200 rounded-lg transition-all peer-checked:bg-[#ad1457] peer-checked:border-[#ad1457] flex items-center justify-center">
                          <svg className={`w-3 h-3 text-white transition-opacity ${rememberMe ? 'opacity-100' : 'opacity-0'}`} fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      </div>
                      <span className="ml-3 text-sm font-semibold text-slate-500 group-hover:text-slate-700 transition-colors">Keep me signed in</span>
                    </label>
                  </div>

                  {/* Sign In Button */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="btn-shine w-full py-5 bg-[#ad1457] hover:bg-[#880e4f] text-white font-extrabold rounded-2xl shadow-[0_12px_32px_-8px_rgba(173,20,87,0.3)] hover:shadow-[0_16px_40px_-8px_rgba(173,20,87,0.4)] transition-all duration-300 transform active:scale-[0.98] disabled:opacity-70 flex items-center justify-center space-x-3 text-lg"
                  >
                    {isLoading ? (
                      <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                      <>
                        <span>Sign In</span>
                        <FaArrowRight className="text-sm" />
                      </>
                    )}
                  </button>
                </form>

                <div className="relative my-10">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-100"></div>
                  </div>
                  <div className="relative flex justify-center text-xs uppercase tracking-[0.3em] font-bold text-slate-300">
                    <span className="bg-white/0 px-4">Social Connect</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">


                </div>

                <div className="mt-12 text-center">
                  <p className="text-slate-500 font-medium">
                    New to the club?{" "}
                    <Link to="/register" className="text-[#ad1457] font-bold hover:underline underline-offset-[6px] decoration-2">
                      Create Account
                    </Link>
                  </p>
                </div>

                <div className="mt-8 flex items-center justify-center space-x-2 text-slate-300">
                  <FaShieldAlt className="text-xs" />
                  <span className="text-[10px] font-bold uppercase tracking-widest leading-none mt-0.5">Secure Cloud Auth</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
