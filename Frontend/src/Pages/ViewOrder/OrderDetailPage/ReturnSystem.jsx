import React, { useState } from 'react';
import { RefreshCw, Calendar, Clock } from 'lucide-react';
import ReturnModal from '../../Modal/ReturnModal';
import { createReturn } from '../../Services/api';

const ReturnSystem = ({ order, onUpdate }) => {
  const [selectedItem, setSelectedItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const eligibleItems = order.items.filter(item => 
    !item.return.exists && order.can_return
  );

  const returnRequests = order.items.filter(item => item.return.exists);

  const handleReturnSubmit = async (returnData) => {
    try {
      await createReturn({
        ...returnData,
        order_id: order.order_id,
        user_id: 1 // This should come from auth context
      });
      setIsModalOpen(false);
      setSelectedItem(null);
      onUpdate();
    } catch (error) {
      console.error('Return submission error:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Return Policy Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-center gap-3 mb-3">
          <RefreshCw className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-blue-900">Return Policy</h3>
        </div>
        <ul className="text-blue-800 text-sm space-y-1">
          <li>• {order.return_window_days}-day return window</li>
          <li>• Free pickup service</li>
          <li>• Refund processed within 7 business days</li>
          <li>• Original tags and packaging should be intact</li>
        </ul>
      </div>

      {/* Eligible Items for Return */}
      {eligibleItems.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Items Eligible for Return</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {eligibleItems.map((item) => (
              <div key={item.product_id} className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <img
                      src={item.images[0]}
                      alt={item.product_name}
                      className="w-16 h-16 object-cover rounded"
                    />
                    <div>
                      <h4 className="font-medium text-gray-900">{item.product_name}</h4>
                      <p className="text-gray-600 text-sm">Delivered on {new Date().toLocaleDateString()}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedItem(item);
                      setIsModalOpen(true);
                    }}
                    className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
                  >
                    Return Item
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Return Requests */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Your Return Requests</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {returnRequests.length > 0 ? (
            returnRequests.map((item) => (
              <div key={item.return.id} className="p-6">
                <div className="flex items-center gap-4">
                  <img
                    src={item.images[0]}
                    alt={item.product_name}
                    className="w-16 h-16 object-cover rounded"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-gray-900">{item.product_name}</h4>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        item.return.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                        item.return.status === 'Approved' ? 'bg-green-100 text-green-800' :
                        item.return.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {item.return.status}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm mt-1">Reason: {item.return.reason}</p>
                    <p className="text-gray-600 text-sm">Requested on {new Date().toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-6 text-center text-gray-500">
              No return requests yet.
            </div>
          )}
        </div>
      </div>

      {/* Return Modal */}
      {isModalOpen && selectedItem && (
        <ReturnModal
          item={selectedItem}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedItem(null);
          }}
          onSubmit={handleReturnSubmit}
        />
      )}
    </div>
  );
};

export default ReturnSystem;
