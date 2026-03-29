import { API_BASE_URL } from "../../../config";
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { PDFDownloadLink } from "@react-pdf/renderer";
import InvoicePDF from "../../ViewOrder/InvoicePDF";
import axios from "axios";
import {
  ArrowLeft,
  Package,
  Truck,
  CheckCircle,
  Clock,
  MapPin,
  Calendar,
  IndianRupee,
  RotateCcw,
  Download,
  Share2,
  X,
  MessageCircle,
  Star,
  Box,
  Home,
  RefreshCw,
  UserCheck,
  Percent,
  Tag,
  CreditCard,
  FileText,
  ShieldCheck,
} from "lucide-react";

const OrderDetailPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusHistory, setStatusHistory] = useState([]);
  const [isReturnOpen, setIsReturnOpen] = useState(false);
  const initialReturnForm = {
    reason: "",
    itemCondition: "Unopened",
    refundMethod: "original",
    description: "",
    pickupDate: "",
    pickupTimeSlot: "",
    images: [],
    agree: false,
  };
  const [returnForm, setReturnForm] = useState(initialReturnForm);
  const [returnSubmitted, setReturnSubmitted] = useState(false);
  const [generatedRma, setGeneratedRma] = useState("");
  const [orderReturns, setOrderReturns] = useState([]);
  const [returnLoading, setReturnLoading] = useState(false);
  const [returnError, setReturnError] = useState(null);

  // Review modal state
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [reviewImages, setReviewImages] = useState([]);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState(null);
  const [selectedReviewProductId, setSelectedReviewProductId] = useState(null);
  const [reviewedMap, setReviewedMap] = useState({});
  const [reviewStatusLoading, setReviewStatusLoading] = useState(false);
  const [isEditingReview, setIsEditingReview] = useState(false);

  // NEW: Status icons mapping
  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return <Clock className="w-5 h-5" />;
      case "confirmed":
        return <UserCheck className="w-5 h-5" />;
      case "packed":
        return <RefreshCw className="w-5 h-5" />;
      case "ready_to_ship":
        return <Box className="w-5 h-5" />;
      case "shipped":
        return <Truck className="w-5 h-5" />;
      case "out_for_delivery":
        return <Home className="w-5 h-5" />;
      case "delivered":
        return <CheckCircle className="w-5 h-5" />;
      case "cancelled":
        return <X className="w-5 h-5" />;
      case "returned":
        return <RotateCcw className="w-5 h-5" />;
      default:
        return <Package className="w-5 h-5" />;
    }
  };

  // NEW: Status color mapping
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return "text-yellow-600 bg-yellow-100 border-yellow-200";
      case "confirmed":
        return "text-blue-600 bg-blue-100 border-blue-200";
      case "packed":
        return "text-purple-600 bg-purple-100 border-purple-200";
      case "ready_to_ship":
        return "text-indigo-600 bg-indigo-100 border-indigo-200";
      case "shipped":
        return "text-teal-600 bg-teal-100 border-teal-200";
      case "out_for_delivery":
        return "text-orange-600 bg-orange-100 border-orange-200";
      case "delivered":
        return "text-emerald-600 bg-emerald-100 border-emerald-200";
      case "cancelled":
        return "text-red-600 bg-red-100 border-red-200";
      case "returned":
        return "text-gray-600 bg-gray-100 border-gray-200";
      default:
        return "text-gray-600 bg-gray-100 border-gray-200";
    }
  };

  // NEW: Status descriptions
  const getStatusDescription = (status) => {
    const descriptions = {
      pending: "Order placed, awaiting confirmation",
      confirmed: "Order confirmed by seller",
      packed: "Seller is processing your order",
      ready_to_ship: "Order packed and ready for shipping",
      shipped: "Order has been dispatched",
      out_for_delivery: "Order is out for delivery",
      delivered: "Order has been delivered",
      cancelled: "Order has been cancelled",
      returned: "Order has been returned",
    };
    return descriptions[status?.toLowerCase()] || "Order status updated";
  };

  // NEW: Compute tracking steps with new statuses
  const computeTrackingSteps = (orderData) => {
    if (!orderData) return [];

    const allSteps = [
      {
        id: "ordered",
        title: "Order Placed",
        description: "Your order has been successfully placed",
        icon: Package,
        status: "completed",
        date: orderData.order_date,
        show: true,
      },
      {
        id: "confirmed",
        title: "Order Confirmed",
        description: "Order confirmed by seller",
        icon: UserCheck,
        status:
          orderData.status === "pending"
            ? "pending"
            : [
                "confirmed",
                "packed",
                "ready_to_ship",
                "shipped",
                "out_for_delivery",
                "delivered",
              ].includes(orderData.status)
            ? "completed"
            : "cancelled",
        date: orderData.status !== "pending" ? orderData.order_date : null,
        show: true,
      },
      {
        id: "packed",
        title: "Packed",
        description: "Seller is processing your order",
        icon: RefreshCw,
        status: [
          "packed",
          "ready_to_ship",
          "shipped",
          "out_for_delivery",
          "delivered",
        ].includes(orderData.status)
          ? "completed"
          : ["confirmed"].includes(orderData.status)
          ? "current"
          : "pending",
        date: [
          "packed",
          "ready_to_ship",
          "shipped",
          "out_for_delivery",
          "delivered",
        ].includes(orderData.status)
          ? orderData.order_date
          : null,
        show: true,
      },
      {
        id: "ready_to_ship",
        title: "Ready to Ship",
        description: "Order packed and ready for shipping",
        icon: Box,
        status: [
          "ready_to_ship",
          "shipped",
          "out_for_delivery",
          "delivered",
        ].includes(orderData.status)
          ? "completed"
          : ["packed"].includes(orderData.status)
          ? "current"
          : "pending",
        date: orderData.shipped_at,
        show: true,
      },
      {
        id: "shipped",
        title: "Shipped",
        description: "Order has been dispatched",
        icon: Truck,
        status: ["shipped", "out_for_delivery", "delivered"].includes(
          orderData.status
        )
          ? "completed"
          : ["ready_to_ship"].includes(orderData.status)
          ? "current"
          : "pending",
        date: orderData.shipped_at,
        show: true,
      },
      {
        id: "out_for_delivery",
        title: "Out for Delivery",
        description: "Order is out for delivery",
        icon: Home,
        status: ["out_for_delivery", "delivered"].includes(orderData.status)
          ? "completed"
          : ["shipped"].includes(orderData.status)
          ? "current"
          : "pending",
        date: orderData.delivered_at
          ? new Date(orderData.delivered_at).toLocaleDateString()
          : null,
        show: true,
      },
      {
        id: "delivered",
        title: "Delivered",
        description: "Order has been delivered",
        icon: CheckCircle,
        status:
          orderData.status === "delivered"
            ? "completed"
            : ["out_for_delivery"].includes(orderData.status)
            ? "current"
            : "pending",
        date: orderData.delivered_at,
        show: true,
      },
    ];

    // If order is cancelled or returned, show appropriate steps
    if (orderData.status === "cancelled") {
      return [
        ...allSteps.slice(0, 2),
        {
          id: "cancelled",
          title: "Cancelled",
          description: "Order has been cancelled",
          icon: X,
          status: "completed",
          date: orderData.updated_at,
          show: true,
        },
      ];
    }

    if (orderData.status === "returned") {
      return [
        ...allSteps.slice(0, 7),
        {
          id: "returned",
          title: "Returned",
          description: "Order has been returned",
          icon: RotateCcw,
          status: "completed",
          date: orderData.updated_at,
          show: true,
        },
      ];
    }

    return allSteps.filter((step) => step.show);
  };

  // NEW: Get progress percentage based on status
  const getProgressPercent = (status) => {
    const statusOrder = {
      pending: 0,
      confirmed: 14,
      packed: 28,
      ready_to_ship: 42,
      shipped: 56,
      out_for_delivery: 70,
      delivered: 100,
      cancelled: 0,
      returned: 100,
    };
    return statusOrder[status?.toLowerCase()] || 0;
  };

  // NEW: Format date with time
  const formatDateTime = (dateString) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateString;
    }
  };

  const formatCurrency = (amount) => {
    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 0,
      }).format(amount || 0);
    } catch {
      return `₹${amount || 0}`;
    }
  };

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      setError("User not authenticated");
      setLoading(false);
      return;
    }

    let intervalId;

    const fetchOrder = async (isInitial = false) => {
      try {
        if (isInitial) setLoading(true);
        const res = await axios.get(
          `${API_BASE_URL}/api/order/user/${userId}`
        );
        const orders = res.data?.orders || [];
        const found = orders.find(
          (o) => String(o.order_id) === String(orderId)
        );
        if (!found) {
          if (isInitial) setError("Order not found");
        } else {
          setOrder(found);

          // Fetch status history for this order
          try {
            const historyRes = await axios.get(
              `${API_BASE_URL}/api/order/${orderId}/history`
            );
            setStatusHistory(historyRes.data?.timeline || []);
          } catch (historyError) {
            console.log("Could not fetch status history, using computed steps");
            setStatusHistory(computeTrackingSteps(found));
          }

          // Stop polling if order is in a terminal state
          const terminalStatuses = ["delivered", "cancelled", "returned"];
          if (terminalStatuses.includes(found.status?.toLowerCase())) {
            clearInterval(intervalId);
          }
        }
      } catch (e) {
        if (isInitial) setError(e?.message || "Failed to load order");
      } finally {
        if (isInitial) setLoading(false);
      }
    };

    fetchOrder(true);

    // Set up polling for status updates every 30 seconds
    intervalId = setInterval(() => {
      fetchOrder(false);
    }, 30000);

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [orderId]);

  // Fetch review status per product for this order
  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (!userId || !order || !Array.isArray(order.items)) return;
    const productIds = Array.from(
      new Set(order.items.map((i) => i.product_id).filter(Boolean))
    );
    if (productIds.length === 0) return;
    const run = async () => {
      try {
        setReviewStatusLoading(true);
        const results = await Promise.allSettled(
          productIds.map((pid) =>
            axios.get(
              `${API_BASE_URL}/api/review/has-reviewed/${userId}/${pid}`
            )
          )
        );
        const map = {};
        results.forEach((res, idx) => {
          const pid = productIds[idx];
          if (res.status === "fulfilled") {
            const data = res.value?.data || {};
            map[pid] = {
              reviewed: !!data.reviewed,
              review: data.review || null,
            };
          } else {
            map[pid] = { reviewed: false, review: null };
          }
        });
        setReviewedMap(map);
      } finally {
        setReviewStatusLoading(false);
      }
    };
    run();
  }, [order]);

  // Fetch existing returns for this order and user
  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (!userId || !orderId) return;
    const fetchReturns = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/return/get`);
        const rows = Array.isArray(res.data) ? res.data : [];
        const filtered = rows.filter(
          (r) =>
            String(r.order_id) === String(orderId) &&
            String(r.user_id) === String(userId)
        );
        setOrderReturns(filtered);
      } catch (e) {
        console.error("Failed to fetch returns", e?.message || e);
      }
    };
    fetchReturns();
  }, [orderId]);

  const downloadInvoice = () => {
    // Create invoice content
    const o = mapToInvoice(order);
    const invoiceContent = `
INVOICE

Order Details:
Order ID: ${o.id}
Order Date: ${new Date(o.orderDate).toLocaleDateString()}
Status: ${o.status.toUpperCase()}

Customer Information:
Name: ${o.customerName}
Email: ${o.customerEmail}
Phone: ${o.customerPhone}
Address: ${o.deliveryAddress}

Product Details:
Product: ${o.productName}
Quantity: ${o.quantity}
Unit Price: ₹${(o.subtotal / Math.max(o.quantity, 1)).toFixed(0)}

Price Breakdown:
Subtotal: ₹${o.subtotal}
Tax: ₹${o.tax}
Shipping: ₹${o.shipping}
${o.discount > 0 ? `Discount: -₹${o.discount}` : ""}
Total: ₹${o.totalAmount}

Payment Information:
Method: ${o.paymentMethod}
Tracking Number: ${o.trackingNumber || "N/A"}

Additional Information:
Carrier: ${o.carrier}
Service Level: ${o.serviceLevel}
Return Policy: ${o.returnPolicy}
Warranty: ${o.warranty}

Thank you for your purchase!
    `;

    // Create blob and download
    const blob = new Blob([invoiceContent], { type: "text/plain" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `invoice-${o.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const shareOrder = () => {
    const o = mapToInvoice(order);
    const shareData = {
      title: `Order ${o.id} - ${o.productName}`,
      text: `Check out my order: ${o.productName} (${o.status}) - Total: ₹${o.totalAmount}`,
      url: window.location.href,
    };

    if (
      navigator.share &&
      navigator.canShare &&
      navigator.canShare(shareData)
    ) {
      navigator.share(shareData).catch((error) => {
        console.log("Error sharing:", error);
        fallbackShare();
      });
    } else {
      fallbackShare();
    }
  };

  const fallbackShare = () => {
    const o = mapToInvoice(order);
    const shareText = `Order ${o.id} - ${o.productName}\nStatus: ${o.status}\nTotal: ₹${o.totalAmount}\n\nView details: ${window.location.href}`;

    if (navigator.clipboard) {
      navigator.clipboard
        .writeText(shareText)
        .then(() => {
          alert("Order details copied to clipboard!");
        })
        .catch(() => {
          copyToClipboardFallback(shareText);
        });
    } else {
      copyToClipboardFallback(shareText);
    }
  };

  const copyToClipboardFallback = (text) => {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand("copy");
      alert("Order details copied to clipboard!");
    } catch (err) {
      console.error("Failed to copy: ", err);
      alert("Failed to copy to clipboard. Please copy manually:\n\n" + text);
    }
    document.body.removeChild(textArea);
  };

  const handleReturnFormChange = (field, value) => {
    setReturnForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleReturnImagesChange = (event) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;
    const remainingSlots = 3 - returnForm.images.length;
    const limitedFiles = files.slice(0, Math.max(remainingSlots, 0));
    const newImages = limitedFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setReturnForm((prev) => ({
      ...prev,
      images: [...prev.images, ...newImages].slice(0, 3),
    }));
    event.target.value = "";
  };

  const removeReturnImage = (index) => {
    setReturnForm((prev) => {
      const updated = [...prev.images];
      const [removed] = updated.splice(index, 1);
      if (removed && removed.preview) URL.revokeObjectURL(removed.preview);
      return { ...prev, images: updated };
    });
  };

  const closeReturnModal = () => {
    returnForm.images.forEach((img) => {
      if (img.preview) URL.revokeObjectURL(img.preview);
    });
    setReturnForm(initialReturnForm);
    setReturnSubmitted(false);
    setGeneratedRma("");
    setIsReturnOpen(false);
  };

  const openReturnModal = () => {
    setIsReturnOpen(true);
    if (orderReturns.length > 0) {
      const r = orderReturns[0];
      setReturnSubmitted(true);
      setGeneratedRma(`RMA-${r.id}`);
      setReturnForm((prev) => ({
        ...prev,
        reason: r.reason || "",
        itemCondition: r.item_condition || "Unopened",
        refundMethod: r.refund_method || "original",
        description: r.details || "",
        pickupDate: r.pickup_date ? String(r.pickup_date).split("T")[0] : "",
        pickupTimeSlot: r.pickup_slot || "",
        images: [],
        agree: true,
      }));
    }
  };

  const canSubmitReturn =
    returnForm.reason &&
    returnForm.refundMethod &&
    returnForm.pickupDate &&
    returnForm.pickupTimeSlot &&
    returnForm.agree &&
    !returnLoading;

  const submitReturnRequest = async () => {
    try {
      setReturnLoading(true);
      setReturnError(null);
      const userId = localStorage.getItem("userId");
      if (!userId) {
        setReturnError("User not authenticated");
        setReturnLoading(false);
        return;
      }

      const payload = {
        order_id: order.order_id,
        user_id: userId,
        reason: returnForm.reason,
        item_condition: returnForm.itemCondition,
        details: returnForm.description,
        images: (returnForm.images || []).map(
          (img) => img?.file?.name || "image"
        ),
        refund_method: returnForm.refundMethod,
        pickup_date: returnForm.pickupDate,
        pickup_slot: returnForm.pickupTimeSlot,
      };

      const res = await axios.post(
        `${API_BASE_URL}/api/return/add`,
        payload
      );
      const newId = res?.data?.returnId;
      if (newId) {
        setGeneratedRma(`RMA-${newId}`);
        setReturnSubmitted(true);
        setOrderReturns((prev) => [
          { id: newId, return_status: "pending", ...payload },
          ...prev,
        ]);
      } else {
        setGeneratedRma(`RMA-${Math.floor(100000 + Math.random() * 900000)}`);
        setReturnSubmitted(true);
      }
    } catch (e) {
      setReturnError(
        e?.response?.data?.error ||
          e?.message ||
          "Failed to submit return request"
      );
    } finally {
      setReturnLoading(false);
    }
  };

  const openReviewModal = () => {
    const items = order?.items || [];
    const firstUnreviewed = items.find(
      (itm) => !reviewedMap[itm.product_id]?.reviewed
    );
    const defaultProductId =
      (firstUnreviewed || items[0] || {}).product_id || null;
    setSelectedReviewProductId(defaultProductId);
    const info = reviewedMap[defaultProductId];
    if (info?.reviewed && info.review) {
      setReviewRating(Number(info.review.rating) || 0);
      setReviewText(info.review.comment || "");
      const imgs = Array.isArray(info.review.images)
        ? info.review.images.map((url) => ({ file: null, preview: url }))
        : [];
      setReviewImages(imgs.slice(0, 3));
    } else {
      setReviewRating(0);
      setReviewText("");
      setReviewImages([]);
    }
    setIsEditingReview(false);
    setIsReviewOpen(true);
  };

  const closeReviewModal = () => {
    reviewImages.forEach((img) => {
      if (img.preview) URL.revokeObjectURL(img.preview);
    });
    setIsReviewOpen(false);
    setReviewRating(0);
    setReviewText("");
    setReviewImages([]);
    setReviewLoading(false);
    setReviewError(null);
    setSelectedReviewProductId(null);
  };

  const handleReviewImagesChange = (event) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;
    const remainingSlots = 3 - reviewImages.length;
    const limitedFiles = files.slice(0, Math.max(remainingSlots, 0));
    const newImages = limitedFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setReviewImages((prev) => [...prev, ...newImages].slice(0, 3));
    event.target.value = "";
  };

  const removeReviewImage = (index) => {
    setReviewImages((prev) => {
      const updated = [...prev];
      const [removed] = updated.splice(index, 1);
      if (removed && removed.preview) URL.revokeObjectURL(removed.preview);
      return updated;
    });
  };

  const canSubmitReview =
    reviewRating > 0 &&
    selectedReviewProductId &&
    !reviewLoading &&
    (!reviewedMap[selectedReviewProductId]?.reviewed ||
      (reviewedMap[selectedReviewProductId]?.reviewed && isEditingReview));

  const submitReview = async () => {
    try {
      setReviewLoading(true);
      setReviewError(null);
      const userId = localStorage.getItem("userId");
      if (!userId) {
        setReviewError("User not authenticated");
        setReviewLoading(false);
        return;
      }

      const existing = reviewedMap[selectedReviewProductId];
      const isUpdating =
        existing?.reviewed && existing?.review?.id && isEditingReview;

      const formData = new FormData();
      formData.append("user_id", userId);
      formData.append("product_id", selectedReviewProductId);
      formData.append("order_id", orderId);
      formData.append("rating", reviewRating);
      formData.append("comment", reviewText);

      reviewImages.forEach((image) => {
        if (image.file) {
          formData.append("images", image.file);
        }
      });

      if (isUpdating) {
        const reviewId = existing.review.id;
        const res = await axios.put(
          `${API_BASE_URL}/api/review/reviews/${reviewId}`,
          formData,
          {
            headers: { "Content-Type": "multipart/form-data" },
          }
        );
        const newImages = Array.isArray(res?.data?.images)
          ? res.data.images
          : existing.review.images;
        alert("Your review was updated.");
        setReviewedMap((prev) => ({
          ...prev,
          [selectedReviewProductId]: {
            reviewed: true,
            review: {
              id: reviewId,
              rating: reviewRating,
              comment: reviewText,
              images: newImages,
              created_at: existing.review.created_at,
            },
          },
        }));
        closeReviewModal();
      } else {
        await axios.post(`${API_BASE_URL}/api/review/add`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        alert("Thanks for your review!");
        setReviewedMap((prev) => ({
          ...prev,
          [selectedReviewProductId]: {
            reviewed: true,
            review: {
              rating: reviewRating,
              comment: reviewText,
              images: reviewImages.map((img) => img.preview),
              created_at: new Date().toISOString(),
            },
          },
        }));
        closeReviewModal();
      }
    } catch (e) {
      setReviewError(
        e?.response?.data?.message || e.message || "Failed to submit review"
      );
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-700 font-medium">
            {error || "Order not found"}
          </p>
          <button
            onClick={() => navigate(-1)}
            className="mt-4 px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const firstItem = order.items?.[0];
  const productImage = firstItem?.product_images
    ? `${API_BASE_URL}/uploads/products/${firstItem.product_images.replace(
        /^\["|"\]$/g,
        ""
      )}`
    : "";
  const productName = firstItem?.product_name || "Order Items";
  const totalQuantity = (order.items || []).reduce(
    (sum, i) => sum + (i.quantity || 0),
    0
  );
  const placedDate = order.order_date ? formatDateTime(order.order_date) : "";
  const steps =
    statusHistory.length > 0 ? statusHistory : computeTrackingSteps(order);
  const progressPercent = getProgressPercent(order.status);
  const subtotal = (order.items || []).reduce(
    (sum, i) => sum + (Number(i.price) || 0) * (Number(i.quantity) || 0),
    0
  );
  const deliveryAddress = [order.address, order.city, order.pincode]
    .filter(Boolean)
    .join(", ");

  // NEW: Check if order has tracking info
  const hasTrackingInfo = order.tracking_id || order.tracking_number;
  const trackingNumber = order.tracking_id || order.tracking_number;
  const carrier = order.carrier || "Standard Shipping";
  const estimatedDelivery = order.estimated_delivery
    ? formatDateTime(order.estimated_delivery)
    : null;

  // Calculate totals for invoice
  const calculateInvoiceTotals = (o) => {
    const itemsSubtotal = (o.items || []).reduce(
      (sum, i) => sum + (Number(i.price) || 0) * (Number(i.quantity) || 0),
      0
    );
    
    const originalSubtotal = o.original_subtotal || o.subtotal || itemsSubtotal;
    const productDiscount = o.product_discount || 0;
    const couponDiscount = o.discount_amount || 0;
    const totalDiscount = productDiscount + couponDiscount;
    
    const subtotalAfterDiscount = (o.subtotal_after_product_discount || originalSubtotal) - couponDiscount;
    const shipping = o.shipping_amount || o.shipping_cost || 0;
    const deliveryCharge = o.delivery_charge || 0;
    const tax = o.tax_amount || 0;
    
    const grandTotal = o.grand_total || 
      (subtotalAfterDiscount + shipping + deliveryCharge + tax);
    
    return {
      originalSubtotal,
      productDiscount,
      couponDiscount,
      totalDiscount,
      subtotalAfterDiscount,
      shipping,
      deliveryCharge,
      tax,
      grandTotal,
      itemsSubtotal
    };
  };

  const invoiceTotals = calculateInvoiceTotals(order);

  const mapToInvoice = (o) => {
    const fi = o.items?.[0];
    const name = fi?.product_name || "Order Items";
    const qty = totalQuantity || 1;
    
    return {
      id: o.order_id,
      productName: (o.items?.length || 0) > 1 ? `${name} ` : name,
      orderDate: o.order_date,
      status: (o.status || "").toLowerCase(),
      quantity: qty,
      deliveryAddress: [o.address, o.city, o.pincode].filter(Boolean).join(", "),
      customerName: o.address_name || "",
      customerPhone: o.address_phone || "",
      paymentMethod: o.payment_method || "N/A",
      
      // Pricing Details
      subtotal: invoiceTotals.originalSubtotal,
      productDiscount: invoiceTotals.productDiscount,
      couponDiscount: invoiceTotals.couponDiscount,
      couponCode: o.coupon_code || "",
      shipping: invoiceTotals.shipping,
      deliveryCharge: invoiceTotals.deliveryCharge,
      tax: invoiceTotals.tax,
      totalAmount: invoiceTotals.grandTotal,
      totalDiscount: invoiceTotals.totalDiscount,
      subtotalAfterDiscount: invoiceTotals.subtotalAfterDiscount,
      
      // Shipping Details
      shippingMethod: o.shipping_method_name || "",
      trackingNumber: o.tracking_id || "",
      carrier: o.carrier || "",
      estimatedDelivery: o.estimated_delivery || "",
      
      // Additional info for PDF
      returnPolicy: "10 days return policy",
      warranty: "Manufacturer warranty as applicable",
    };
  };

  const invoiceData = mapToInvoice(order);

  return (
    <>
      <div className="min-h-screen bg-[#FAF9F6]">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
          <div className="max-w-6xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => navigate(-1)}
                  className="p-2 rounded-lg hover:bg-slate-100 transition-colors duration-200"
                >
                  <ArrowLeft className="w-5 h-5 text-slate-600" />
                </button>
                <div>
                  <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
                    Order Details
                  </h1>
                  <p className="text-sm text-slate-500 font-medium">#{order.order_id}</p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <PDFDownloadLink
                  document={<InvoicePDF order={invoiceData} />}
                  fileName={`invoice-${order.order_id}.pdf`}
                  className="p-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors duration-200 flex items-center space-x-1 shadow-sm"
                  title="Download Invoice"
                >
                  {({ loading }) => (
                    <>
                      <FileText className="w-4 h-4" />
                      <span className="text-sm font-medium">
                        {loading ? "Generating..." : "Invoice"}
                      </span>
                    </>
                  )}
                </PDFDownloadLink>
                <button
                  onClick={shareOrder}
                  className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors duration-200 shadow-sm"
                  title="Share Order Details"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Product Information */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <div className="flex flex-col sm:flex-row items-start space-y-4 sm:space-y-0 sm:space-x-6">
                  {productImage ? (
                    <img
                      src={productImage}
                      alt={productName}
                      className="w-32 h-32 rounded-xl object-cover border-2 border-emerald-100"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="w-32 h-32 rounded-xl border-2 border-emerald-100 bg-gray-100 flex items-center justify-center">
                      <Package className="w-8 h-8 text-gray-400" />
                    </div>
                  )}
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      {(order.items?.length || 0) > 1
                        ? `${productName}`
                        : productName}
                    </h2>

                    {/* Status Description */}
                    <div className="mb-4">
                      <p className="text-gray-600">
                        {getStatusDescription(order.status)}
                      </p>
                    </div>

                    <div className="flex items-center space-x-4 text-sm text-gray-600 mb-4">
                      <span>Quantity: {totalQuantity}</span>
                      <span>•</span>
                      <span>Order Date: {placedDate}</span>
                    </div>

                    {/* Status with Description */}
                    <div
                      className={`inline-flex items-center space-x-2 px-3 py-2 rounded-lg ${getStatusColor(
                        order.status
                      )}`}
                    >
                      {getStatusIcon(order.status)}
                      <div>
                        <span className="font-medium capitalize">
                          {order.status.replace(/_/g, " ")}
                        </span>
                        <p className="text-xs">
                          {getStatusDescription(order.status)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Items Details */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  Order Items ({totalQuantity})
                </h3>
                <div className="space-y-4">
                  {order.items?.map((item, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center">
                        {item.product_images ? (
                          <img
                            src={`${API_BASE_URL}/uploads/products/${item.product_images.replace(/^\["|"\]$/g, "")}`}
                            alt={item.product_name}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          <Package className="w-6 h-6 text-gray-400" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">
                          {item.product_name}
                        </p>
                        <div className="flex justify-between text-sm text-gray-600">
                          <span>Qty: {item.quantity}</span>
                          <span>Price: {formatCurrency(item.price)}</span>
                          <span>Total: {formatCurrency(item.quantity * item.price)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tracking Information */}
              {order.tracking_id && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="bg-blue-100 p-3 rounded-full text-blue-600">
                      <Truck className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">Tracking Information</h3>
                      <p className="text-sm text-gray-500">Track your package with this ID</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Tracking ID</span>
                    <span className="text-xl font-black text-blue-600 font-mono">{order.tracking_id}</span>
                  </div>
                </div>
              )}

              {/* Secure Delivery OTP */}
              {order.status === 'out_for_delivery' && order.delivery_otp && (
                <div className="bg-slate-900 rounded-2xl shadow-sm p-6 text-white border border-slate-800">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="bg-white/20 p-3 rounded-full backdrop-blur-sm">
                        <ShieldCheck className="w-8 h-8" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold">Secure Delivery Code</h3>
                        <p className="text-emerald-50 font-medium">Share this code with the delivery agent to receive your order</p>
                      </div>
                    </div>
                    <div className="bg-white text-emerald-600 px-8 py-3 rounded-xl font-black text-3xl tracking-[0.2em] shadow-inner">
                      {order.delivery_otp}
                    </div>
                  </div>
                </div>
              )}

              {/* Order Progress Tracking */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-gray-900">
                    Order Progress
                  </h3>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-rose-500 rounded-full animate-pulse"></div>
                    <span className="text-xs text-rose-600 font-medium tracking-wide">
                      Live Tracking
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-8">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-slate-600">
                      Progress
                    </span>
                    <span className="text-sm font-bold text-slate-900">
                      {progressPercent}%
                    </span>
                  </div>
                  <div className="relative">
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div
                        className="bg-slate-900 h-2 rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${progressPercent}%` }}
                      ></div>
                    </div>
                    {/* Progress markers */}
                    <div className="absolute top-1/2 left-0 right-0 flex justify-between -translate-y-1/2 px-0">
                      {[0, 14, 28, 42, 56, 70, 100].map((percent) => (
                        <div
                          key={percent}
                          className={`w-3.5 h-3.5 rounded-full border-2 border-white ${
                            progressPercent >= percent
                              ? "bg-slate-900"
                              : "bg-slate-200"
                          }`}
                        ></div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Timeline Steps */}
                <div className="space-y-6">
                  {steps.map((step, index) => (
                    <div key={step.id} className="flex items-start">
                      {/* Step Indicator */}
                      <div className="relative flex-shrink-0">
                        <div
                          className={`w-12 h-12 rounded-full flex items-center justify-center border-4 border-white shadow-sm ${
                            step.status === "completed"
                              ? "bg-slate-900 text-white"
                              : step.status === "current"
                              ? "bg-rose-600 text-white"
                              : step.status === "cancelled"
                              ? "bg-red-500 text-white"
                              : "bg-slate-100 text-slate-400"
                          }`}
                        >
                          <step.icon className="w-6 h-6" />
                        </div>
                        {index < steps.length - 1 && (
                          <div
                            className={`absolute left-1/2 top-full w-0.5 h-6 -translate-x-1/2 ${
                              step.status === "completed" ||
                              step.status === "current"
                                ? "bg-slate-900"
                                : "bg-slate-200"
                            }`}
                          ></div>
                        )}
                      </div>

                      {/* Step Content */}
                      <div className="ml-6 flex-1">
                        <div
                          className={`bg-white rounded-xl p-4 border ${
                            step.status === "completed"
                              ? "border-slate-300 shadow-sm"
                              : step.status === "current"
                              ? "border-rose-200 shadow-sm ring-1 ring-rose-100"
                              : step.status === "cancelled"
                              ? "border-red-200 shadow-sm"
                              : "border-slate-100"
                          }`}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-semibold text-slate-900">
                              {step.title}
                            </h4>
                            <span
                              className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                                step.status === "completed"
                                  ? "bg-slate-100 text-slate-700"
                                  : step.status === "current"
                                  ? "bg-rose-50 text-rose-700"
                                  : step.status === "cancelled"
                                  ? "bg-red-50 text-red-700"
                                  : "bg-slate-50 text-slate-500"
                              }`}
                            >
                              {step.status === "completed"
                                ? "Completed"
                                : step.status === "current"
                                ? "In Progress"
                                : step.status === "cancelled"
                                ? "Cancelled"
                                : "Pending"}
                            </span>
                          </div>
                          <p className="text-gray-600 mb-3">
                            {step.description}
                          </p>
                          {step.date && (
                            <div className="flex items-center text-sm text-gray-500">
                              <Calendar className="w-4 h-4 mr-2" />
                              <span>{formatDateTime(step.date)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Tracking Info Section */}
                {hasTrackingInfo && (
                  <div className="mt-8 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-200">
                    <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
                      <Truck className="w-5 h-5 mr-2" />
                      Tracking Information
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Tracking Number</p>
                        <p className="font-bold text-gray-900">
                          {trackingNumber}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Carrier</p>
                        <p className="font-bold text-gray-900">{carrier}</p>
                      </div>
                      {estimatedDelivery && (
                        <div className="md:col-span-2">
                          <p className="text-sm text-gray-600">
                            Estimated Delivery
                          </p>
                          <p className="font-bold text-gray-900">
                            {estimatedDelivery}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Complete Price Breakdown - Table Format */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                  <IndianRupee className="w-5 h-5 mr-2" />
                  Price Details
                </h3>
                
                <div className="space-y-3">
                  {/* Table Header */}
                  <div className="grid grid-cols-2 border-b pb-2 mb-2">
                    <div className="font-medium text-gray-700">Description</div>
                    <div className="font-medium text-gray-700 text-right">Amount</div>
                  </div>
                  
                  {/* Original Price */}
                  <div className="grid grid-cols-2 py-1">
                    <div className="text-gray-600">Original Price</div>
                    <div className="text-right font-medium">
                      {formatCurrency(invoiceTotals.originalSubtotal)}
                    </div>
                  </div>
                  
                  {/* Product Discount */}
                  {invoiceTotals.productDiscount > 0 && (
                    <div className="grid grid-cols-2 py-1">
                      <div className="text-gray-600 flex items-center">
                        <Tag className="w-4 h-4 mr-1" />
                        Product Discount
                      </div>
                      <div className="text-right font-medium text-green-600">
                        -{formatCurrency(invoiceTotals.productDiscount)}
                      </div>
                    </div>
                  )}
                  
                  {/* Coupon Discount */}
                  {invoiceTotals.couponDiscount > 0 && (
                    <div className="grid grid-cols-2 py-1">
                      <div className="text-gray-600 flex items-center">
                        <Percent className="w-4 h-4 mr-1" />
                        Coupon Discount {order.coupon_code ? `(${order.coupon_code})` : ""}
                      </div>
                      <div className="text-right font-medium text-green-600">
                        -{formatCurrency(invoiceTotals.couponDiscount)}
                      </div>
                    </div>
                  )}
                  
                  {/* Subtotal after discount */}
                  {(invoiceTotals.productDiscount > 0 || invoiceTotals.couponDiscount > 0) && (
                    <div className="grid grid-cols-2 py-1 pl-4 text-sm">
                      <div className="text-gray-500">After Discounts</div>
                      <div className="text-right text-gray-600">
                        {formatCurrency(invoiceTotals.subtotalAfterDiscount)}
                      </div>
                    </div>
                  )}
                  
                  {/* Shipping */}
                  <div className="grid grid-cols-2 py-1 border-t border-gray-100 pt-2">
                    <div className="text-gray-600">
                      Shipping {order.shipping_method_name ? `(${order.shipping_method_name})` : ""}
                    </div>
                    <div className="text-right font-medium">
                      {invoiceTotals.shipping > 0 
                        ? formatCurrency(invoiceTotals.shipping) 
                        : "FREE"}
                    </div>
                  </div>
                  
                  {/* Delivery Charge */}
                  {invoiceTotals.deliveryCharge > 0 && (
                    <div className="grid grid-cols-2 py-1">
                      <div className="text-gray-600">Delivery Charge</div>
                      <div className="text-right font-medium">
                        {formatCurrency(invoiceTotals.deliveryCharge)}
                      </div>
                    </div>
                  )}
                  
                  {/* Tax */}
                  {invoiceTotals.tax > 0 && (
                    <div className="grid grid-cols-2 py-1">
                      <div className="text-gray-600">Tax</div>
                      <div className="text-right font-medium">
                        {formatCurrency(invoiceTotals.tax)}
                      </div>
                    </div>
                  )}
                  
                  {/* Divider */}
                  <div className="border-t border-gray-200 pt-3 mt-2"></div>
                  
                  {/* Total Discount */}
                  {invoiceTotals.totalDiscount > 0 && (
                    <div className="grid grid-cols-2 py-1">
                      <div className="font-medium text-gray-700">Total Discount</div>
                      <div className="text-right font-medium text-green-600">
                        -{formatCurrency(invoiceTotals.totalDiscount)}
                      </div>
                    </div>
                  )}
                  
                  {/* Grand Total */}
                  <div className="grid grid-cols-2 py-3 mt-2 bg-slate-50 rounded-lg px-4 border border-slate-100">
                    <div className="font-bold text-slate-900 text-lg">Grand Total</div>
                    <div className="text-right font-bold text-slate-900 text-lg">
                      {formatCurrency(invoiceTotals.grandTotal)}
                    </div>
                  </div>
                  
                  {/* Payment Method */}
                  <div className="pt-2 text-sm text-gray-500 flex items-center">
                    <CreditCard className="w-4 h-4 mr-1" />
                    <span>
                      Paid via:{" "}
                      <span className="font-medium capitalize">
                        {order.payment_method || "COD"}
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              {/* (Order Items moved to main content column) */}
              {/* Order Summary with all details */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  Order Summary
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Order ID</span>
                    <span className="font-medium">#{order.order_id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Order Date</span>
                    <span className="font-medium">{placedDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Order Status</span>
                    <span
                      className={`font-medium capitalize ${getStatusColor(
                        order.status
                      )} px-2 py-1 rounded-full text-xs`}
                    >
                      {order.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Payment Method</span>
                    <span className="font-medium capitalize">
                      {order.payment_method || "COD"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Items Count</span>
                    <span className="font-medium">{totalQuantity}</span>
                  </div>
                  
                  {/* Discount & Coupon Details */}
                  {order.coupon_code && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Coupon Applied</span>
                      <span className="font-medium text-green-600">
                        {order.coupon_code} (-{formatCurrency(order.discount_amount || 0)})
                      </span>
                    </div>
                  )}
                  
                  {(order.product_discount || 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Product Discount</span>
                      <span className="font-medium text-green-600">
                        -{formatCurrency(order.product_discount)}
                      </span>
                    </div>
                  )}
                  
                  {invoiceTotals.totalDiscount > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Discount</span>
                      <span className="font-medium text-green-600">
                        -{formatCurrency(invoiceTotals.totalDiscount)}
                      </span>
                    </div>
                  )}
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Shipping Method</span>
                    <span className="font-medium">
                      {order.shipping_method_name || "Standard"}
                    </span>
                  </div>
                  
                  {(order.shipping_amount || 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Shipping Cost</span>
                      <span className="font-medium">
                        {formatCurrency(order.shipping_amount)}
                      </span>
                    </div>
                  )}
                  
                  {(order.delivery_charge || 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Delivery Charge</span>
                      <span className="font-medium">
                        {formatCurrency(order.delivery_charge)}
                      </span>
                    </div>
                  )}
                  
                  {(order.tax_amount || 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tax Amount</span>
                      <span className="font-medium">
                        {formatCurrency(order.tax_amount)}
                      </span>
                    </div>
                  )}
                  
                  {order.estimated_delivery && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Est. Delivery</span>
                      <span className="font-medium">
                        {formatDateTime(order.estimated_delivery)}
                      </span>
                    </div>
                  )}
                  
                  {order.tracking_id && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tracking ID</span>
                      <span className="font-medium">{order.tracking_id}</span>
                    </div>
                  )}
                  
                  {order.carrier && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Carrier</span>
                      <span className="font-medium">{order.carrier}</span>
                    </div>
                  )}
                  
                  {order.order_notes && (
                    <div className="mt-3 pt-3 border-t">
                      <p className="text-gray-600 mb-1">Order Notes</p>
                      <p className="text-sm text-gray-700 bg-gray-50 p-2 rounded">
                        {order.order_notes}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  Quick Actions
                </h3>
                <div className="space-y-3">
                  <button className="w-full bg-slate-900 text-white py-3 px-4 rounded-xl hover:bg-slate-800 transition-colors duration-200 flex items-center justify-center space-x-2 font-semibold text-sm">
                    <MessageCircle className="w-4 h-4" />
                    <span>Contact Support</span>
                  </button>

                  {/* Show return option only for delivered orders */}
                  {order.status === "delivered" && (
                    <button
                      onClick={openReturnModal}
                      className="w-full bg-white border border-slate-200 text-slate-700 py-3 px-4 rounded-xl hover:bg-slate-50 transition-colors duration-200 flex items-center justify-center space-x-2 font-semibold text-sm shadow-sm"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>
                        {orderReturns.length > 0
                          ? "View Return"
                          : "Return Item"}
                      </span>
                    </button>
                  )}

                  {orderReturns.length > 0 && (
                    <div className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-2">
                      Existing return found: RMA-{orderReturns[0]?.id}{" "}
                      {orderReturns[0]?.return_status
                        ? `(${orderReturns[0].return_status})`
                        : ""}
                    </div>
                  )}

                  {/* Show review option only for delivered orders */}
                  {order.status === "delivered" && (
                    <button
                      onClick={openReviewModal}
                      className="w-full bg-yellow-100 text-yellow-800 py-3 px-4 rounded-xl hover:bg-yellow-200 transition-colors duration-200 flex items-center justify-center space-x-2"
                    >
                      <Star className="w-4 h-4" />
                      <span>Rate & Review</span>
                    </button>
                  )}
                  <PDFDownloadLink
                    document={<InvoicePDF order={invoiceData} />}
                    fileName={`invoice-${order.order_id}.pdf`}
                    className="w-full bg-white border border-slate-200 text-slate-700 py-3 px-4 rounded-xl hover:bg-slate-50 transition-colors duration-200 flex items-center justify-center space-x-2 font-semibold text-sm shadow-sm"
                  >
                    {({ loading }) => (
                      <>
                        <Download className="w-4 h-4" />
                        <span>
                          {loading ? "Generating PDF..." : "Download Invoice"}
                        </span>
                      </>
                    )}
                  </PDFDownloadLink>
                </div>
              </div>

              {/* Shipping Information */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-6">
                  Shipping Information
                </h3>
                <div className="flex flex-col gap-6">
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-3 flex items-center">
                      <MapPin className="w-4 h-4 mr-2" />
                      Delivery Address
                    </h4>
                    <div className="text-gray-600">
                      <p className="font-medium">{order.address_name || "—"}</p>
                      <p>{deliveryAddress || "—"}</p>
                      {order.address_phone ? (
                        <p>{order.address_phone}</p>
                      ) : null}
                    </div>
                  </div>
                  {hasTrackingInfo && (
                    <div className="border-t border-slate-100 pt-4">
                      <h4 className="font-semibold text-gray-800 mb-3 flex items-center">
                        <Truck className="w-4 h-4 mr-2" />
                        Tracking Details
                      </h4>
                      <div className="space-y-2 text-sm">
                        <p>
                          <span className="font-medium">Tracking Number:</span>{" "}
                          {trackingNumber}
                        </p>
                        <p>
                          <span className="font-medium">Carrier:</span>{" "}
                          {carrier}
                        </p>
                        {estimatedDelivery && (
                          <p>
                            <span className="font-medium">
                              Estimated Delivery:
                            </span>{" "}
                            {estimatedDelivery}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Return Modal */}
      {isReturnOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={closeReturnModal}
          ></div>
          <div className="relative bg-white w-full max-w-2xl mx-4 rounded-2xl shadow-xl border border-green-100/60">
            <div className="flex items-center justify-between px-6 py-4 border-b bg-gradient-to-r from-emerald-50 to-green-50 rounded-t-2xl">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Return item
                </h3>
              </div>
              <button
                onClick={closeReturnModal}
                className="p-2 rounded-lg hover:bg-emerald-100 text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[80vh] overflow-y-auto px-6 py-5 space-y-6">
              {!returnSubmitted ? (
                <>
                  {/* Return form steps */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-gray-900">
                      Why are you returning this?
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {[
                        "Didn't like the quality",
                        "Wrong item received",
                        "Damaged / Defective item",
                        "Missing parts / accessories",
                        "Size / fit issue",
                        "Arrived late",
                        "Other",
                      ].map((option) => (
                        <label
                          key={option}
                          className={`flex items-center space-x-2 p-3 rounded-xl border cursor-pointer transition ${
                            returnForm.reason === option
                              ? "border-emerald-300 bg-emerald-50"
                              : "border-gray-200 hover:bg-gray-50"
                          }`}
                        >
                          <input
                            type="radio"
                            name="return-reason"
                            className="accent-emerald-600"
                            checked={returnForm.reason === option}
                            onChange={() =>
                              handleReturnFormChange("reason", option)
                            }
                          />
                          <span className="text-sm text-gray-800">
                            {option}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-gray-900">
                      Item condition
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {["Unopened", "Opened", "Used"].map((option) => (
                        <button
                          key={option}
                          onClick={() =>
                            handleReturnFormChange("itemCondition", option)
                          }
                          className={`px-3 py-1.5 rounded-full text-sm border transition ${
                            returnForm.itemCondition === option
                              ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                              : "border-gray-200 hover:bg-gray-50 text-gray-700"
                          }`}
                          type="button"
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-gray-900">
                      Add details (optional)
                    </h4>
                    <textarea
                      value={returnForm.description}
                      onChange={(e) =>
                        handleReturnFormChange("description", e.target.value)
                      }
                      placeholder="Share more context to help us process your return faster"
                      rows={3}
                      className="w-full rounded-xl border border-gray-200 focus:border-emerald-300 focus:ring-0 text-sm p-3"
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-semibold text-gray-900">
                        Upload images (optional)
                      </h4>
                      <span className="text-xs text-gray-500">
                        {returnForm.images.length}/3
                      </span>
                    </div>
                    <div className="flex gap-3 flex-wrap">
                      {returnForm.images.map((img, idx) => (
                        <div
                          key={idx}
                          className="relative w-20 h-20 rounded-lg border overflow-hidden"
                        >
                          <img
                            src={img.preview}
                            alt="preview"
                            className="w-full h-full object-cover"
                          />
                          <button
                            onClick={() => removeReturnImage(idx)}
                            className="absolute -top-2 -right-2 bg-white border border-gray-200 rounded-full p-1 shadow-sm"
                          >
                            <X className="w-4 h-4 text-gray-600" />
                          </button>
                        </div>
                      ))}
                      {returnForm.images.length < 3 && (
                        <label className="w-20 h-20 flex flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-gray-200 text-xs text-gray-600 cursor-pointer hover:bg-gray-50">
                          <span className="text-emerald-600">+</span>
                          <span>Add</span>
                          <input
                            onChange={handleReturnImagesChange}
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">
                      Supported: JPG, PNG, WEBP. Max 3 images.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-gray-900">
                      Refund method
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {[
                        { key: "original", label: "Original payment method" },
                        { key: "wallet", label: "Gift Card / Wallet credit" },
                      ].map((opt) => (
                        <label
                          key={opt.key}
                          className={`flex items-center space-x-2 p-3 rounded-xl border cursor-pointer transition ${
                            returnForm.refundMethod === opt.key
                              ? "border-emerald-300 bg-emerald-50"
                              : "border-gray-200 hover:bg-gray-50"
                          }`}
                        >
                          <input
                            type="radio"
                            name="refund-method"
                            className="accent-emerald-600"
                            checked={returnForm.refundMethod === opt.key}
                            onChange={() =>
                              handleReturnFormChange("refundMethod", opt.key)
                            }
                          />
                          <span className="text-sm text-gray-800">
                            {opt.label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-gray-900">
                      Schedule pickup
                    </h4>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <input
                        type="date"
                        className="w-full rounded-xl border border-gray-200 focus:border-emerald-300 focus:ring-0 text-sm p-2.5"
                        value={returnForm.pickupDate}
                        onChange={(e) =>
                          handleReturnFormChange("pickupDate", e.target.value)
                        }
                        min={new Date().toISOString().split("T")[0]}
                      />
                      <select
                        className="w-full rounded-xl border border-gray-200 focus:border-emerald-300 focus:ring-0 text-sm p-2.5"
                        value={returnForm.pickupTimeSlot}
                        onChange={(e) =>
                          handleReturnFormChange(
                            "pickupTimeSlot",
                            e.target.value
                          )
                        }
                      >
                        <option value="">Select time slot</option>
                        {[
                          "9 AM - 12 PM",
                          "12 PM - 3 PM",
                          "3 PM - 6 PM",
                          "6 PM - 9 PM",
                        ].map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                    <p className="text-xs text-gray-500">
                      Pickup address defaults to your delivery address. Carrier
                      will contact you if needed.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <label className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        className="mt-1 accent-emerald-600"
                        checked={returnForm.agree}
                        onChange={(e) =>
                          handleReturnFormChange("agree", e.target.checked)
                        }
                      />
                      <span className="text-xs text-gray-600">
                        I agree to the return policy. Items must be in original
                        condition with all tags/accessories. Refund will be
                        issued after quality check.
                      </span>
                    </label>
                  </div>
                </>
              ) : (
                <div className="text-center space-y-3">
                  <div className="mx-auto w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center">
                    <CheckCircle className="w-7 h-7 text-emerald-600" />
                  </div>
                  <h4 className="text-lg font-semibold text-gray-900">
                    Return request submitted
                  </h4>
                  <p className="text-sm text-gray-600">
                    Your Return Merchandise Authorization has been created.
                  </p>
                  <div className="bg-gray-50 rounded-xl border border-gray-200 p-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Return Id</span>
                      <span className="font-semibold text-gray-900">
                        {generatedRma}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-gray-600">Pickup slot</span>
                      <span className="font-medium text-gray-900">
                        {returnForm.pickupDate || "-"}{" "}
                        {returnForm.pickupTimeSlot
                          ? `(${returnForm.pickupTimeSlot})`
                          : ""}
                      </span>
                    </div>
                  </div>
                  <ul className="text-xs text-gray-600 space-y-1 text-left">
                    <li>• Keep the item ready with original packaging.</li>
                    <li>• Courier partner will verify the item at pickup.</li>
                    <li>
                      • Refund will be initiated within 2-5 business days after
                      QC.
                    </li>
                  </ul>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 px-6 py-4 border-t bg-white rounded-b-2xl">
              {returnError && (
                <div className="text-sm text-red-600 bg-red-50 border border-red-200 p-2 rounded mr-auto">
                  {returnError}
                </div>
              )}
              {!returnSubmitted ? (
                <>
                  <button
                    onClick={closeReturnModal}
                    className="px-4 py-2 rounded-xl text-gray-700 bg-gray-100 hover:bg-gray-200 text-sm font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={submitReturnRequest}
                    disabled={!canSubmitReturn}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold text-white ${
                      canSubmitReturn
                        ? "bg-emerald-600 hover:bg-emerald-700"
                        : "bg-gray-400 cursor-not-allowed"
                    }`}
                  >
                    {returnLoading ? "Submitting..." : "Submit Return"}
                  </button>
                </>
              ) : (
                <button
                  onClick={closeReturnModal}
                  className="ml-auto px-4 py-2 rounded-xl text-white bg-emerald-600 hover:bg-emerald-700 text-sm font-semibold"
                >
                  Done
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {isReviewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={closeReviewModal}
          ></div>
          <div className="relative bg-white w-full max-w-xl mx-4 rounded-2xl shadow-xl border border-yellow-100/60">
            <div className="flex items-center justify-between px-6 py-4 border-b bg-gradient-to-r from-yellow-50 to-amber-50 rounded-t-2xl">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Rate & Review
                </h3>
                <p className="text-xs text-gray-600">
                  Share your experience like on Amazon/Flipkart
                </p>
              </div>
              <button
                onClick={closeReviewModal}
                className="p-2 rounded-lg hover:bg-yellow-100 text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[80vh] overflow-y-auto px-6 py-5 space-y-6">
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-gray-900">
                  Select item
                </h4>
                <select
                  value={selectedReviewProductId || ""}
                  onChange={(e) =>
                    setSelectedReviewProductId(Number(e.target.value) || null)
                  }
                  className="w-full rounded-xl border border-gray-200 focus:border-yellow-300 focus:ring-0 text-sm p-2.5"
                >
                  {(order.items || []).map((itm) => {
                    const isReviewed = reviewedMap[itm.product_id]?.reviewed;
                    return (
                      <option key={itm.product_id} value={itm.product_id}>
                        {itm.product_name}
                        {isReviewed ? " (Reviewed)" : ""}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-gray-900">
                  Your rating
                </h4>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setReviewRating(n)}
                      className={`p-1 rounded hover:bg-yellow-50 ${
                        reviewRating >= n ? "text-yellow-500" : "text-gray-300"
                      }`}
                      aria-label={`Rate ${n} star${n > 1 ? "s" : ""}`}
                      disabled={
                        !!reviewedMap[selectedReviewProductId]?.reviewed &&
                        !isEditingReview
                      }
                    >
                      <Star className="w-6 h-6 fill-current" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-gray-900">
                  Write a review (optional)
                </h4>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="What did you like or dislike? How was the quality?"
                  rows={4}
                  className="w-full rounded-xl border border-gray-200 focus:border-yellow-300 focus:ring-0 text-sm p-3"
                  disabled={
                    !!reviewedMap[selectedReviewProductId]?.reviewed &&
                    !isEditingReview
                  }
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-gray-900">
                    Add photos (optional)
                  </h4>
                  <span className="text-xs text-gray-500">
                    {reviewImages.length}/3
                  </span>
                </div>
                <div className="flex gap-3 flex-wrap">
                  {reviewImages.map((img, idx) => (
                    <div
                      key={idx}
                      className="relative w-20 h-20 rounded-lg border overflow-hidden"
                    >
                      <img
                        src={img.preview}
                        alt="review"
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={() => removeReviewImage(idx)}
                        className="absolute -top-2 -right-2 bg-white border border-gray-200 rounded-full p-1 shadow-sm"
                        disabled={
                          !!reviewedMap[selectedReviewProductId]?.reviewed &&
                          !isEditingReview
                        }
                      >
                        <X className="w-4 h-4 text-gray-600" />
                      </button>
                    </div>
                  ))}
                  {reviewImages.length < 3 &&
                    (!reviewedMap[selectedReviewProductId]?.reviewed ||
                      isEditingReview) && (
                      <label className="w-20 h-20 flex flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-gray-200 text-xs text-gray-600 cursor-pointer hover:bg-gray-50">
                        <span className="text-yellow-600">+</span>
                        <span>Add</span>
                        <input
                          onChange={handleReviewImagesChange}
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                        />
                      </label>
                    )}
                </div>
                <p className="text-xs text-gray-500">
                  Supported: JPG, PNG, WEBP. Max 3 images.
                </p>
                {reviewedMap[selectedReviewProductId]?.reviewed &&
                  !isEditingReview && (
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 p-2 rounded">
                        You have already reviewed this item.
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsEditingReview(true)}
                        className="text-xs px-3 py-1 rounded bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
                      >
                        Edit Review
                      </button>
                    </div>
                  )}
              </div>

              {reviewError && (
                <div className="text-sm text-red-600 bg-red-50 border border-red-200 p-2 rounded">
                  {reviewError}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 px-6 py-4 border-t bg-white rounded-b-2xl">
              <button
                onClick={closeReviewModal}
                className="px-4 py-2 rounded-xl text-gray-700 bg-gray-100 hover:bg-gray-200 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={submitReview}
                disabled={!canSubmitReview}
                className={`px-4 py-2 rounded-xl text-sm font-semibold text-white ${
                  canSubmitReview
                    ? "bg-yellow-500 hover:bg-yellow-600"
                    : "bg-gray-400 cursor-not-allowed"
                }`}
              >
                {reviewLoading
                  ? isEditingReview
                    ? "Updating..."
                    : "Submitting..."
                  : isEditingReview
                  ? "Update Review"
                  : "Submit Review"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default OrderDetailPage;
