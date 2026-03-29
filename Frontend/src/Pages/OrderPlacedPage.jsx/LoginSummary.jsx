import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../../Context/UserContext";
import {
  Shield,
  Truck,
  Bell,
  Star,
  CheckCircle,
  ArrowLeft,
  CreditCard,
  MapPin,
  Package,
  CheckCircle2,
} from "lucide-react";

export default function LoginSummary() {
  const [isChecked, setIsChecked] = useState(false);
  const navigate = useNavigate();
  const { user } = useContext(UserContext);

  const advantages = [
    { icon: Truck, text: "Easily Track Orders, Hassle free Returns" },
    { icon: Bell, text: "Get Relevant Alerts and Recommendation" },
    { icon: Star, text: "Wishlist, Reviews, Ratings and more." },
  ];

  // Checkout steps
  const steps = [
    { id: 1, name: "Login", icon: CheckCircle2, completed: !!user },
    { id: 2, name: "Address", icon: MapPin, completed: false },
    { id: 3, name: "Order", icon: Package, completed: false },
    { id: 4, name: "Payment", icon: CreditCard, completed: false },
    { id: 5, name: "Confirmation", icon: CheckCircle, completed: false },
  ];

  const handleContinue = () => {
    if (user) {
      navigate("/checkout-address");
    } else {
      navigate("/login", { state: { fromCheckout: true } });
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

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
            Back to Cart
          </button>
        </div>

        {/* Progress Bar - Minimalist */}
        <div className="max-w-3xl mx-auto mb-16">
          <div className="relative flex justify-between">
            {/* Background Line */}
            <div className="absolute top-1/2 left-0 w-full h-px bg-slate-200 -translate-y-1/2 -z-10"></div>

            {steps.map((step, index) => (
              <div key={step.id} className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors border ${
                    step.completed
                      ? "bg-slate-900 border-slate-900 text-white"
                      : step.id === 1
                        ? "bg-white border-slate-900 text-slate-900 shadow-sm"
                        : "bg-white border-slate-200 text-slate-400"
                  }`}
                >
                  <step.icon className={`w-4 h-4`} />
                </div>
                <span
                  className={`mt-2 text-[10px] font-semibold uppercase tracking-widest ${
                    step.completed || step.id === 1
                      ? "text-slate-900"
                      : "text-slate-400"
                  }`}
                >
                  {step.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Main Action Card */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <h1 className="text-3xl md:text-4xl font-semibold text-slate-900 tracking-tight">
                {user ? "Welcome Back" : "Sign In to Checkout"}
              </h1>
              <p className="text-slate-500 font-medium">
                {user
                  ? `You are currently logged in as ${user.fullname}. Please confirm your selection to proceed.`
                  : "Log in to your account or create a new one to securely complete your purchase."}
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-8">
              <div className="space-y-6">
                <div className="flex items-start gap-3">
                  <div className="pt-0.5">
                    <input
                      type="checkbox"
                      id="terms"
                      checked={isChecked}
                      onChange={(e) => setIsChecked(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900 cursor-pointer"
                    />
                  </div>
                  <label
                    htmlFor="terms"
                    className="text-sm text-slate-600 font-medium cursor-pointer"
                  >
                    I have read and agree to the{" "}
                    <a href="#" className="text-slate-900 underline underline-offset-2 hover:text-slate-700">Terms of Service</a>{" "}
                    and{" "}
                    <a href="#" className="text-slate-900 underline underline-offset-2 hover:text-slate-700">Privacy Policy</a>.
                  </label>
                </div>

                <button
                  onClick={handleContinue}
                  disabled={!isChecked}
                  className="w-full py-3.5 bg-slate-900 hover:bg-rose-600 text-white font-semibold rounded-lg transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed uppercase tracking-wide text-sm flex items-center justify-center gap-2"
                >
                  {user ? "Continue to Shipping" : "Sign In to Continue"}
                </button>

                {!user && (
                  <p className="text-center text-sm font-medium text-slate-500 pt-2">
                    New to the store?{" "}
                    <button
                      onClick={() =>
                        navigate("/register", { state: { fromCheckout: true } })
                      }
                      className="text-slate-900 font-semibold hover:text-rose-600 hover:underline underline-offset-2 transition-colors"
                    >
                      Create Account
                    </button>
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Advantages Sidebar */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 md:p-8 space-y-8">
              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-slate-900 tracking-tight">
                  Why Shop with Us?
                </h3>
              </div>

              <div className="space-y-6 flex flex-col">
                {advantages.map((advantage, index) => (
                  <div key={index} className="flex gap-4 items-start">
                    <div className="w-10 h-10 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center flex-shrink-0">
                      <advantage.icon className="w-4 h-4 text-slate-700" />
                    </div>
                    <div className="pt-2">
                      <p className="text-sm font-medium text-slate-700">
                        {advantage.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
