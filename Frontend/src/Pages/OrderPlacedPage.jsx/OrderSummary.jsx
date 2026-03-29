import { API_BASE_URL } from "../../config";
import React, { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../../Context/UserContext";
import {
  fetchRazorpayConfig,
  createOrder,
  openRazorpayCheckout,
} from "../../Pages/Utils/Payment";
import orderSummaryService from "../../Pages/Services/OrderSummaryServices";
import axios from "axios";
import { toast } from "react-toastify";
import {
  Package,
  ArrowLeft,
  Percent,
  Loader,
  CheckCircle,
  XCircle,
  Tag,
  ShoppingBag,
  TrendingDown,
  Sparkles,
  BadgePercent,
  Receipt,
  Minus,
  Plus,
  Equal,
  Calculator,
  Truck,
  Clock,
  Check,
  Shield,
  Info,
  MapPin,
  CreditCard,
  ChevronRight,
  ChevronLeft,
  X,
  CheckCircle2,
  Banknote,
  Wallet,
  ShieldCheck,
} from "lucide-react";

export default function OrderSummary() {
  const [orderItems, setOrderItems] = useState([]);
  const [cartSummary, setCartSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addressesList, setAddressesList] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [couponCode, setCouponCode] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const [couponDetails, setCouponDetails] = useState(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [taxBreakdown, setTaxBreakdown] = useState([]);
  const [calculating, setCalculating] = useState(false);
  const [selectedShippingMethod, setSelectedShippingMethod] = useState(null);
  const [shippingLoading, setShippingLoading] = useState(false);
  const [shippingError, setShippingError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("online"); // 'online' or 'cod'
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const navigate = useNavigate();
  const { user } = useContext(UserContext);

  // API base URLs
  const PRODUCT_DISCOUNT_API = `${API_BASE_URL}/api/product-discounts`;
  const SHIPPING_CALCULATE_API = `${API_BASE_URL}/api/shipping-methods/calculate`;

  const steps = [
    { id: 1, name: "Login", icon: CheckCircle2, completed: true },
    { id: 2, name: "Address", icon: MapPin, completed: true },
    { id: 3, name: "Order", icon: Package, completed: false },
    { id: 4, name: "Payment", icon: CreditCard, completed: false },
    { id: 5, name: "Confirmation", icon: CheckCircle, completed: false },
  ];

  const getFirstImageUrl = (images) => {
    if (!images) return null;
    try {
      if (typeof images === "string") {
        const parsed = JSON.parse(images);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed[0];
      } else if (Array.isArray(images)) return images[0];
    } catch (err) {
      console.error("Image parse error:", err);
    }
    return null;
  };

  const calculateShipping = async (orderAmount) => {
    if (!orderAmount || orderAmount <= 0) {
      setSelectedShippingMethod(null);
      return;
    }
    try {
      setShippingLoading(true);
      const response = await axios.post(SHIPPING_CALCULATE_API, {
        orderAmount: orderAmount,
      });
      if (response.data.shippingCost !== undefined && response.data.method) {
        setSelectedShippingMethod(response.data.method);
      } else {
        setSelectedShippingMethod(null);
        setShippingError("No shipping method found");
      }
    } catch (error) {
      setSelectedShippingMethod(null);
      setShippingError("Failed to calculate shipping");
    } finally {
      setShippingLoading(false);
    }
  };

  const fetchCartWithDiscounts = async (coupon = null) => {
    if (!user?.id) return null;
    try {
      setCalculating(true);
      let url = coupon
        ? `${PRODUCT_DISCOUNT_API}/cart/${user.id}/apply-coupon`
        : `${PRODUCT_DISCOUNT_API}/cart/${user.id}`;
      const response = await axios({
        method: coupon ? "POST" : "GET",
        url,
        data: coupon ? { couponCode: coupon.trim() } : null,
      });
      return response.data;
    } catch (error) {
      throw error;
    } finally {
      setCalculating(false);
    }
  };

  const fetchOrderSummary = async (coupon = null) => {
    if (!user?.id) return;
    try {
      setLoading(true);
      const result = await fetchCartWithDiscounts(coupon);
      if (result && result.success) {
        setOrderItems(result.items || []);
        setCartSummary(result.summary || {});
        setTaxBreakdown(result.tax_breakdown || []);
        setCouponDetails(result.coupon_details || null);
        const subtotalAfterCoupon =
          result.items?.reduce(
            (sum, item) =>
              sum +
              (item.item_subtotal_after_coupon || item.item_subtotal || 0),
            0,
          ) || 0;
        await calculateShipping(subtotalAfterCoupon);
        if (coupon)
          setCouponMessage(
            result.coupon_error || "Coupon applied successfully!",
          );
      } else {
        setOrderItems([]);
        if (coupon) setCouponMessage(result?.error || "Failed to apply coupon");
      }
    } catch (error) {
      setOrderItems([]);
      if (coupon)
        setCouponMessage(
          error.response?.data?.error || "Failed to process request",
        );
    } finally {
      setLoading(false);
    }
  };

  const applyCoupon = async () => {
    if (!couponCode.trim()) return setCouponMessage("Enter a coupon code");
    setApplyingCoupon(true);
    await fetchOrderSummary(couponCode.trim());
    setApplyingCoupon(false);
  };

  const removeCoupon = () => {
    setCouponCode("");
    setCouponMessage("");
    setCouponDetails(null);
    fetchOrderSummary();
  };

  const fetchAddresses = async () => {
    if (!user?.id) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/order/${user.id}`);
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          setAddressesList(data);
          const storedAddressId = localStorage.getItem("selectedAddressId");
          let addressIdToUse =
            storedAddressId || (data.length > 0 ? String(data[0].id) : null);
          const validAddress = data.find(
            (addr) => String(addr.id) === String(addressIdToUse),
          );
          if (!validAddress && data.length > 0)
            addressIdToUse = String(data[0].id);
          setSelectedAddressId(addressIdToUse);
          setSelectedAddress(
            data.find((addr) => String(addr.id) === String(addressIdToUse)),
          );
        }
      }
    } catch (error) {
      console.error("Addresses fetch error:", error);
    }
  };

  const calculateTotals = () => {
    const originalSubtotal = orderItems.reduce(
      (sum, item) => sum + item.original_price * item.quantity,
      0,
    );
    const subtotalAfterProductDiscount = orderItems.reduce(
      (sum, item) => sum + (item.item_subtotal || 0),
      0,
    );
    const subtotalAfterCoupon = orderItems.reduce(
      (sum, item) =>
        sum + (item.item_subtotal_after_coupon || item.item_subtotal || 0),
      0,
    );
    const totalProductDiscount = orderItems.reduce(
      (sum, item) => sum + (item.product_discount_total || 0),
      0,
    );
    const totalCouponDiscount = orderItems.reduce(
      (sum, item) => sum + (item.coupon_discount || 0),
      0,
    );
    const totalTax = orderItems.reduce(
      (sum, item) => sum + (item.item_tax || 0),
      0,
    );
    const shippingCost = selectedShippingMethod
      ? Number(selectedShippingMethod.cost)
      : 0;
    const finalTotal = subtotalAfterCoupon + totalTax + shippingCost;
    return {
      originalSubtotal,
      subtotalAfterProductDiscount,
      subtotalAfterCoupon,
      totalProductDiscount,
      totalCouponDiscount,
      totalDiscount: totalProductDiscount + totalCouponDiscount,
      totalTax,
      shippingCost,
      finalTotal,
      itemCount: orderItems.length,
      totalSavings: totalProductDiscount + totalCouponDiscount,
    };
  };

  const totals = calculateTotals();

  const handlePlaceOrder = async (paymentDetails = {}) => {
    const orderItemsData = orderItems.map((item) => ({
      product_id: item.product_id,
      quantity: item.quantity,
      price: item.current_price || item.price || 0,
      original_price: item.original_price || item.price || 0,
      tax_amount: item.item_tax || 0,
      tax_rate: item.tax_rate || 0,
      tax_name: item.tax_name || null,
      product_type: item.product_type,
      product_discount: item.product_discount_total || 0,
      coupon_discount: item.coupon_discount || 0,
      item_subtotal: item.item_subtotal || 0,
      item_subtotal_after_coupon:
        item.item_subtotal_after_coupon || item.item_subtotal || 0,
      item_total_with_tax: item.item_total_with_tax || 0,
    }));

    await orderSummaryService.placeOrder({
      userId: user.id,
      payment_method: paymentDetails.method || "razorpay",
      payment_status: paymentDetails.status || "completed", // 'pending' for COD usually
      total_amount: totals.originalSubtotal,
      grand_total: totals.finalTotal,
      delivery_address_id: selectedAddress.id,
      items: orderItemsData,
      tax_amount: totals.totalTax,
      tax_breakdown: taxBreakdown,
      discount_amount: totals.totalCouponDiscount,
      subtotal: totals.subtotalAfterCoupon,
      coupon_code: couponDetails?.code || null,
      product_discount: totals.totalProductDiscount,
      shipping_method_id: selectedShippingMethod.id,
      shipping_cost: totals.shippingCost,
      shipping_method_name: selectedShippingMethod.name,
      delivery_charge: totals.shippingCost,
      estimated_delivery_days: selectedShippingMethod.estimated_days || 5,
      original_subtotal: totals.originalSubtotal,
      subtotal_after_product_discount: totals.subtotalAfterProductDiscount,
      subtotal_after_coupon: totals.subtotalAfterCoupon,
      total_discount: totals.totalDiscount,
    });

    // Short delay to show updated loading state if needed, but navigation is immediate
    navigate("/checkout-confirmation", {
      state: {
        status: "success",
        totals,
        address: selectedAddress,
        items: orderItems,
      },
    });
  };

  const handlePayment = async () => {
    if (!selectedAddress) return toast.warning("Select shipping address");
    if (!selectedShippingMethod)
      return toast.warning("Shipping calculation in progress");

    setIsProcessingPayment(true);

    try {
      if (paymentMethod === "cod") {
        // Cash on Delivery Flow
        await handlePlaceOrder({ method: "cod", status: "pending" });
      } else {
        // Online Payment Flow (Razorpay)
        const config = await fetchRazorpayConfig();
        const order = await createOrder(totals.finalTotal);

        const options = {
          key: config.key_id,
          amount: order.amount,
          currency: order.currency,
          order_id: order.id,
          name: "Vasmi Ecommerce",
          description: "Secure Payment for your order",
          handler: async function (response) {
            try {
              // We should keep loading state true here
              const verifyResponse = await fetch(
                `${API_BASE_URL}/api/payments/verify-payment`,
                {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                  }),
                },
              );
              const verifyData = await verifyResponse.json();
              if (verifyData.success) {
                await handlePlaceOrder({
                  method: verifyData.payment_method || "razorpay",
                  status: "completed",
                });
              } else {
                toast.error("Payment verification failed");
                setIsProcessingPayment(false);
              }
            } catch (e) {
              toast.error("Verification failed");
              setIsProcessingPayment(false);
            }
          },
          prefill: { name: user?.fullname, email: user?.email },
          theme: { color: "#16a34a" },
          modal: {
            ondismiss: function () {
              setIsProcessingPayment(false);
            },
          },
        };
        await openRazorpayCheckout(options);
      }
    } catch (e) {
      // If Razorpay dialog is closed or error occurs
      console.error(e);
      // Only toast if it's not a dismiss action (though dismiss throws error usually)
      if (e.message !== "Payment popup closed") {
        toast.error("Payment failed or cancelled");
      }
      setIsProcessingPayment(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      fetchOrderSummary();
      fetchAddresses();
    } else navigate("/checkout-login");
  }, [user]);

  return (
    <div className="bg-[#FAF9F6] min-h-screen py-10 px-4 md:px-8 relative">
      {/* Full Screen Loading Overlay */}
      {isProcessingPayment && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-4">
          <div className="bg-white p-6 rounded-2xl shadow-xl flex flex-col items-center space-y-5 max-w-sm w-full">
            <div className="relative">
              <div className="w-12 h-12 border-4 border-slate-100 border-t-slate-900 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-slate-900 animate-pulse" />
              </div>
            </div>
            <div className="text-center space-y-1">
              <h3 className="text-lg font-semibold text-slate-900 tracking-tight">
                Processing Order
              </h3>
              <p className="text-sm font-medium text-slate-500">
                Please wait while we secure your order...
              </p>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest pt-2">
                Do not refresh
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto">
        {/* Back navigation */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="group flex items-center text-slate-500 hover:text-slate-900 transition-colors text-xs font-semibold uppercase tracking-wider"
          >
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to Shipping
          </button>
        </div>

        {/* Progress Bar */}
        <div className="max-w-3xl mx-auto mb-16">
          <div className="relative flex justify-between">
            <div className="absolute top-1/2 left-0 w-full h-px bg-slate-200 -translate-y-1/2 -z-10"></div>
            {steps.map((step) => (
              <div key={step.id} className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors border ${
                    step.completed
                      ? "bg-slate-900 border-slate-900 text-white"
                      : step.id === 3
                        ? "bg-white border-slate-900 text-slate-900 shadow-sm"
                        : "bg-white border-slate-200 text-slate-400"
                  }`}
                >
                  <step.icon
                    className={`w-4 h-4`}
                  />
                </div>
                <span
                  className={`mt-2 text-[10px] font-semibold uppercase tracking-widest ${
                    step.completed || step.id === 3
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
          <div className="lg:col-span-8 space-y-8">
            <div className="space-y-2">
              <h1 className="text-3xl md:text-4xl font-semibold text-slate-900 tracking-tight">
                Review your order
              </h1>
              <p className="text-slate-500 font-medium">
                Please double-check your items, delivery destination and payment
                method before proceeding.
              </p>
            </div>

            {/* Address Info */}
            {selectedAddress && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2 text-slate-900">
                    <MapPin className="w-5 h-5 text-slate-700" />
                    <h3 className="text-sm font-semibold tracking-tight">
                      Destination Details
                    </h3>
                  </div>
                  <button
                    onClick={() => navigate("/checkout-address")}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-700 transition-colors uppercase tracking-wider"
                  >
                    Change
                  </button>
                </div>
                <div className="space-y-1">
                  <p className="text-lg font-semibold text-slate-900 tracking-tight">
                    {selectedAddress.full_name || selectedAddress.name}
                  </p>
                  <p className="text-sm text-slate-500 max-w-md leading-relaxed">
                    {selectedAddress.address}, {selectedAddress.city},{" "}
                    {selectedAddress.pincode}
                  </p>
                  <p className="text-xs font-semibold text-slate-700 tracking-wide pt-1">
                    {selectedAddress.phone}
                  </p>
                </div>
              </div>
            )}

            {/* Payment Method Selection */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-slate-900 border-b border-slate-100 pb-3">
                <CreditCard className="w-5 h-5 text-slate-700" />
                <h3 className="text-sm font-semibold tracking-tight">Payment Method</h3>
              </div>
              <div className="grid md:grid-cols-2 gap-4 pt-2">
                <div
                  onClick={() => setPaymentMethod("online")}
                  className={`cursor-pointer rounded-xl p-4 border transition-colors flex items-center gap-4 shadow-sm ${
                    paymentMethod === "online"
                      ? "bg-slate-50 border-slate-900 ring-1 ring-slate-900"
                      : "bg-white border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors border ${
                      paymentMethod === "online"
                        ? "bg-slate-900 border-slate-900 text-white"
                        : "bg-slate-50 border-slate-200 text-slate-500"
                    }`}
                  >
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <p
                      className={`text-sm font-semibold tracking-tight ${paymentMethod === "online" ? "text-slate-900" : "text-slate-700"}`}
                    >
                      Online Payment
                    </p>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">
                      Cards, UPI, Netbanking
                    </p>
                  </div>
                  {paymentMethod === "online" && (
                    <CheckCircle2 className="ml-auto w-5 h-5 text-slate-900" />
                  )}
                </div>

                <div
                  onClick={() => setPaymentMethod("cod")}
                  className={`cursor-pointer rounded-xl p-4 border transition-colors flex items-center gap-4 shadow-sm ${
                    paymentMethod === "cod"
                       ? "bg-slate-50 border-slate-900 ring-1 ring-slate-900"
                      : "bg-white border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors border ${
                      paymentMethod === "cod"
                        ? "bg-slate-900 border-slate-900 text-white"
                        : "bg-slate-50 border-slate-200 text-slate-500"
                    }`}
                  >
                    <Wallet className="w-5 h-5" />
                  </div>
                  <div>
                    <p
                      className={`text-sm font-semibold tracking-tight ${paymentMethod === "cod" ? "text-slate-900" : "text-slate-700"}`}
                    >
                      Cash on Delivery
                    </p>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">
                      Pay upon receipt
                    </p>
                  </div>
                  {paymentMethod === "cod" && (
                    <CheckCircle2 className="ml-auto w-5 h-5 text-slate-900" />
                  )}
                </div>
              </div>
            </div>

            {/* Item List */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-slate-900 border-b border-slate-100 pb-3">
                <Package className="w-5 h-5 text-slate-700" />
                <h3 className="text-sm font-semibold tracking-tight">Your Items ({orderItems.length})</h3>
              </div>
              <div className="space-y-4 pt-2">
                {orderItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="group relative bg-white rounded-xl p-3 md:p-4 border border-slate-200 hover:border-slate-300 transition-colors shadow-sm flex flex-col sm:flex-row gap-4 sm:items-center"
                  >
                    <div className="w-16 h-16 md:w-20 md:h-20 bg-[#FAF9F6] rounded-lg overflow-hidden flex-shrink-0 border border-slate-100">
                      {getFirstImageUrl(item.product_images) ? (
                        <img
                          src={`${API_BASE_URL}/uploads/products/${getFirstImageUrl(item.product_images)}`}
                          className="w-full h-full object-cover"
                          alt=""
                        />
                      ) : (
                        <Package className="w-8 h-8 text-slate-300 m-auto mt-4" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm md:text-base font-semibold text-slate-900 truncate tracking-tight">
                        {item.name}
                      </h4>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mt-1">
                        Qty: {item.quantity}
                      </p>
                    </div>
                    <div className="text-right flex flex-row sm:flex-col justify-between items-center sm:items-end w-full sm:w-auto mt-2 sm:mt-0 pt-3 sm:pt-0 border-t sm:border-0 border-slate-100">
                      <p className="text-base md:text-lg font-bold text-slate-900 tracking-tight">
                        ₹{item.item_total_with_tax.toFixed(2)}
                      </p>
                      {item.product_discount_total > 0 && (
                        <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mt-1 bg-emerald-50 px-2 py-0.5 rounded-full inline-block">
                          Saved ₹{item.product_discount_total.toFixed(0)}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Pricing Sidebar */}
          <div className="lg:col-span-4 w-full sticky top-32">
            <div className="bg-white rounded-2xl p-5 md:p-6 border border-slate-200 shadow-sm space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 tracking-tight border-b border-slate-100 pb-3">Order Summary</h2>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex justify-between items-center text-slate-600">
                  <span className="text-sm font-medium">Subtotal ({totals.itemCount} items)</span>
                  <span className="font-semibold text-slate-900">₹{totals.originalSubtotal.toFixed(2)}</span>
                </div>
                {totals.totalDiscount > 0 && (
                  <div className="flex justify-between items-center text-emerald-600">
                    <span className="text-sm font-medium">Total Discount</span>
                    <span className="font-semibold">-₹{totals.totalDiscount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center text-slate-600">
                  <span className="text-sm font-medium">Tax</span>
                  <span className="font-semibold text-slate-900">₹{totals.totalTax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-slate-600">
                  <span className="text-sm font-medium">Shipping</span>
                  <span className="font-semibold text-slate-900">
                    {totals.shippingCost > 0
                      ? `₹${totals.shippingCost.toFixed(2)}`
                      : "FREE"}
                  </span>
                </div>
              </div>

              {/* Coupon */}
              <div className="pt-4 border-t border-slate-100 space-y-4">
                {!couponDetails || couponDetails.error ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Coupon Code"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 transition-colors uppercase placeholder:normal-case placeholder:text-slate-400 font-medium"
                    />
                    <button
                      onClick={applyCoupon}
                      className="bg-slate-900 px-4 py-2 rounded-lg text-xs font-semibold text-white tracking-wide hover:bg-slate-800 transition-colors shadow-sm"
                    >
                      Apply
                    </button>
                  </div>
                ) : (
                  <div className="flex justify-between items-center bg-emerald-50 border border-emerald-200 p-3 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-emerald-600" />
                      <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                        {couponDetails.code}
                      </span>
                    </div>
                    <button
                      onClick={removeCoupon}
                      className="text-xs text-emerald-600 hover:text-emerald-800 transition-colors p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
                {couponMessage && (
                  <p className="text-[10px] font-semibold text-emerald-600 uppercase tracking-widest">
                    {couponMessage}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-4">
                <div className="flex justify-between items-end">
                  <p className="text-base font-semibold text-slate-900">Estimated Total</p>
                  <p className="text-2xl font-bold tracking-tight text-rose-600">₹{totals.finalTotal.toFixed(2)}</p>
                </div>

                <div className="space-y-2 pt-2">
                  <button
                    onClick={handlePayment}
                    disabled={isProcessingPayment}
                    className="w-full py-3 bg-slate-900 hover:bg-rose-600 text-white rounded-lg text-sm font-semibold tracking-wide transition-colors shadow-md disabled:bg-slate-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {paymentMethod === "cod"
                      ? "Place Order (COD)"
                      : "Secure Checkout"}
                    {paymentMethod !== "cod" && <ShieldCheck className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-center gap-2 pt-2 opacity-50">
                <Shield className="w-4 h-4 text-slate-500" />
                <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-600">
                  Secure TLS 1.3 Certified
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
