import React from 'react';
import { Package, MapPin, CreditCard, User } from 'lucide-react';

const DetailPage = ({ order, onUpdate }) => {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(price);
  };

  return (
    <div className="space-y-6">
      {/* Delivery Address */}
      <div className="bg-gray-50 rounded-lg p-6">
        <div className="flex items-center gap-3 mb-4">
          <MapPin className="w-5 h-5 text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Delivery Address</h3>
        </div>
        <div className="text-gray-700">
          <p className="font-medium">{order.delivery_address.name}</p>
          <p>{order.delivery_address.address}</p>
          <p>{order.delivery_address.city} - {order.delivery_address.pincode}</p>
          <p className="mt-2">Phone: {order.delivery_address.phone}</p>
        </div>
      </div>

      {/* Order Items */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Package className="w-5 h-5 text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-900">Order Items</h3>
          </div>
        </div>
        
        <div className="divide-y divide-gray-200">
          {order.items.map((item) => (
            <div key={item.order_item_id} className="p-6">
              <div className="flex gap-4">
                <img
                  src={item.images[0] || '/api/placeholder/80/80'}
                  alt={item.product_name}
                  className="w-20 h-20 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{item.product_name}</h4>
                  <p className="text-gray-600 text-sm mt-1">Category: {item.category}</p>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                    <span>Qty: {item.quantity}</span>
                    <span>Price: {formatPrice(item.price)}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{formatPrice(item.item_total)}</p>
                  {item.review.exists ? (
                    <span className="inline-block px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full mt-2">
                      Reviewed
                    </span>
                  ) : order.status === 'delivered' && (
                    <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full mt-2">
                      Can Review
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Order Summary */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-600">Items Total</span>
            <span className="font-medium">{formatPrice(order.total_amount)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Delivery</span>
            <span className="font-medium text-green-600">FREE</span>
          </div>
          <div className="border-t border-gray-200 pt-3 flex justify-between">
            <span className="text-lg font-semibold">Total Amount</span>
            <span className="text-lg font-semibold">{formatPrice(order.total_amount)}</span>
          </div>
        </div>
      </div>

      {/* Payment Information */}
      <div className="bg-gray-50 rounded-lg p-6">
        <div className="flex items-center gap-3 mb-4">
          <CreditCard className="w-5 h-5 text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Payment Information</h3>
        </div>
        <div className="text-gray-700">
          <p><span className="font-medium">Method:</span> {order.payment_method.toUpperCase()}</p>
          <p><span className="font-medium">Status:</span> Paid</p>
        </div>
      </div>
    </div>
  );
};

export default DetailPage;
