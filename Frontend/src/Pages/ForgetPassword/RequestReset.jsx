import { API_BASE_URL } from "../../config";
import React from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const RequestReset= ({ onClose }) => {
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const navigate = useNavigate();

  const validateEmail = () => {
    if (!email) return "Email is required";
    if (!/\S+@\S+\.\S+/.test(email)) return "Enter a valid email";
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateEmail();
    if (validationError) {
      setError(validationError);
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/request-reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("OTP sent to your email!");
        navigate("/reset-otp", { state: { email } });
      } else {
        toast.error(data.message || "Something went wrong");
      }
    } catch (err) {
      console.error("Forgot password error:", err);
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (onClose) onClose();
    navigate("/");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="forgot-password-title"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && handleClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative overflow-hidden">
        {/* Close Button */}
        <button
          onClick={handleClose} aria-label="Close forgot password modal"
          className="absolute top-4 right-4 text-gray-600 hover:text-red-600">
          ✖
        </button>

        {/* Header - Pooja Theme */}
        <div className="bg-gradient-to-r from-orange-500 via-orange-600 to-red-700 p-6 text-white text-center relative">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
            <span className="text-3xl"></span>
          </div>
          <h2 id="forgot-password-title" className="text-2xl font-bold">
            Forgot Password
          </h2>
          <p className="text-orange-100 text-sm">
            Enter your email and we’ll send you a sacred OTP 🌸
          </p>
        </div>

        {/* Form */}
        <div className="p-8 bg-[#fff8e7]">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="forgot-email" className="block text-sm font-semibold text-gray-700 mb-2">
                 Email Address
              </label>
              <input id="forgot-email" type="email" value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-4 transition-all ${
                  error
                    ? "border-red-400 focus:ring-red-100"
                    : "border-orange-300 focus:ring-orange-100 focus:border-orange-500"
                }`}
                placeholder="Enter your email"
              />
              {error && (
                <p className="text-red-600 text-sm mt-2 flex items-center">
                  ⚠ {error}
                </p>
              )}
            </div>

            <button type="submit" disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 focus:ring-4 focus:ring-orange-200 text-white font-semibold rounded-lg transition-all duration-200 flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10"
                      stroke="currentColor" strokeWidth="4"></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 
                      5.291A7.962 7.962 0 014 12H0c0 3.042 
                      1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Sending...
                </>
              ) : (
                "Send Reset OTP "
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-orange-200">
            <p className="text-center text-sm text-gray-600">
              Remembered your password?{" "}
              <button
                onClick={() => navigate("/")}
                className="text-orange-600 font-semibold hover:text-red-700 hover:underline"
              >
                Login here
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RequestReset;
