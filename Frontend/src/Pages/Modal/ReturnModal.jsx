import React, { useState } from "react";
import { X } from "lucide-react";
import { createReturn } from "../Services/api"; // adjust path if needed

const ReturnModal = ({ orderId, productId, onClose, onSuccess }) => {
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const reasons = [
    "Damaged product",
    "Wrong item received",
    "Quality not as expected",
    "Other",
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason) {
      setError("Please select a reason for return");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await createReturn({
        orderId,
        productId,
        reason,
        note,
      });

      if (response.success) {
        onSuccess(); // refresh parent
        onClose();   // close modal
      } else {
        setError(response.message || "Failed to create return request");
      }
    } catch (err) {
      setError("Something went wrong. Try again.");
      console.error("Return submit error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-lg p-6 relative">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
        >
          <X size={20} />
        </button>

        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Request a Return
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Reason */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Reason for Return
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-lg border-gray-300 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">Select a reason</option>
              {reasons.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {/* Note */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Additional Notes (optional)
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              className="w-full rounded-lg border-gray-300 focus:ring-primary-500 focus:border-primary-500"
              placeholder="Provide more details if needed..."
            />
          </div>

          {/* Error */}
          {error && <p className="text-sm text-red-500">{error}</p>}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-600 hover:bg-primary-700 text-white py-2 rounded-lg font-medium disabled:opacity-50"
          >
            {loading ? "Submitting..." : "Submit Return Request"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ReturnModal;
